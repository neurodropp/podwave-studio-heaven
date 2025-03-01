
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1'

// Define CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Define types for our analytics events
type PlaybackEvent = {
  eventType: 'playback_start' | 'playback_progress' | 'playback_end';
  episodeId: string;
  sessionId: string;
  userId?: string;
  position?: number;
  duration?: number;
}

// Create a Supabase client using environment variables
const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const supabase = createClient(supabaseUrl, supabaseKey);

// Rate limiting map to prevent abuse (simple in-memory implementation)
const rateLimits = new Map<string, { count: number, timestamp: number }>();
const RATE_LIMIT = 10; // Max events per minute per session
const RATE_WINDOW = 60 * 1000; // 1 minute in milliseconds

async function handlePlaybackStart(event: PlaybackEvent) {
  try {
    console.log(`Processing playback start for episode ${event.episodeId}`);
    
    // First, increment the view count for this episode
    await supabase.rpc('increment_episode_view_count', {
      p_episode_id: event.episodeId
    });
    
    // Create a new playback session
    const { error } = await supabase
      .from('playback_sessions')
      .insert({
        episode_id: event.episodeId,
        session_id: event.sessionId,
        user_id: event.userId,
        started_at: new Date().toISOString(),
        last_position: 0,
        progress_points: [],
        duration: 0,
      });
    
    if (error) throw error;
    
    return { success: true, message: 'Playback session started' };
  } catch (error) {
    console.error('Error handling playback start:', error);
    return { success: false, error: error.message };
  }
}

async function handlePlaybackProgress(event: PlaybackEvent) {
  try {
    if (event.position === undefined) {
      throw new Error('Position is required for playback progress events');
    }
    
    console.log(`Processing playback progress for episode ${event.episodeId} at position ${event.position}`);
    
    // Update existing session with new position and add to progress points
    const { data, error } = await supabase
      .from('playback_sessions')
      .update({
        last_position: event.position,
        duration: supabase.rpc('greatest', { 
          x: event.position - 0, // Calculate time spent
          y: 0 
        }),
        progress_points: supabase.raw('progress_points || ?', [JSON.stringify([{
          position: event.position,
          timestamp: new Date().toISOString()
        }])]),
        updated_at: new Date().toISOString()
      })
      .eq('episode_id', event.episodeId)
      .eq('session_id', event.sessionId)
      .is('ended_at', null) // Only update active sessions
      .select()
      .single();
    
    if (error) throw error;
    
    if (!data) {
      // If no existing session, create a new one (session might have expired)
      return await handlePlaybackStart(event);
    }
    
    return { success: true, message: 'Playback progress updated' };
  } catch (error) {
    console.error('Error handling playback progress:', error);
    return { success: false, error: error.message };
  }
}

async function handlePlaybackEnd(event: PlaybackEvent) {
  try {
    if (event.position === undefined) {
      throw new Error('Position is required for playback end events');
    }
    
    console.log(`Processing playback end for episode ${event.episodeId} at position ${event.position}`);
    
    // Find the active session for this episode and session ID
    const { data: sessionData, error: sessionError } = await supabase
      .from('playback_sessions')
      .select('*')
      .eq('episode_id', event.episodeId)
      .eq('session_id', event.sessionId)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1)
      .single();
    
    if (sessionError && sessionError.code !== 'PGRST116') {
      throw sessionError;
    }
    
    if (!sessionData) {
      console.log('No active session found for this episode and session ID');
      // Create a completed session if none exists
      const { error } = await supabase
        .from('playback_sessions')
        .insert({
          episode_id: event.episodeId,
          session_id: event.sessionId,
          user_id: event.userId,
          started_at: new Date(new Date().getTime() - 1000).toISOString(), // 1 second ago
          ended_at: new Date().toISOString(),
          last_position: event.position,
          duration: event.position,
          progress_points: [{ position: event.position, timestamp: new Date().toISOString() }]
        });
      
      if (error) throw error;
      
      return { success: true, message: 'Completed session created' };
    }
    
    // Update the session with end time and final position
    const totalDuration = Math.max(
      (event.position - sessionData.last_position) + sessionData.duration,
      0
    );
    
    const { error: updateError } = await supabase
      .from('playback_sessions')
      .update({
        last_position: event.position,
        ended_at: new Date().toISOString(),
        duration: totalDuration,
        progress_points: [...(sessionData.progress_points || []), {
          position: event.position,
          timestamp: new Date().toISOString()
        }],
        updated_at: new Date().toISOString()
      })
      .eq('id', sessionData.id);
    
    if (updateError) throw updateError;
    
    return { success: true, message: 'Playback session completed' };
  } catch (error) {
    console.error('Error handling playback end:', error);
    return { success: false, error: error.message };
  }
}

// Check if a session is rate limited
function isRateLimited(sessionId: string): boolean {
  const now = Date.now();
  const sessionLimit = rateLimits.get(sessionId);
  
  if (!sessionLimit) {
    // First request from this session
    rateLimits.set(sessionId, { count: 1, timestamp: now });
    return false;
  }
  
  if (now - sessionLimit.timestamp > RATE_WINDOW) {
    // Reset if outside the rate window
    rateLimits.set(sessionId, { count: 1, timestamp: now });
    return false;
  }
  
  if (sessionLimit.count >= RATE_LIMIT) {
    // Rate limit exceeded
    return true;
  }
  
  // Increment count
  rateLimits.set(sessionId, { 
    count: sessionLimit.count + 1, 
    timestamp: sessionLimit.timestamp 
  });
  return false;
}

// Main handler for all requests
Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Parse the request body
    const requestData: PlaybackEvent = await req.json();
    
    // Basic validation
    if (!requestData.eventType || !requestData.episodeId || !requestData.sessionId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: eventType, episodeId, or sessionId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Check for rate limiting
    if (isRateLimited(requestData.sessionId)) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    let result;
    
    // Route to the appropriate handler based on event type
    switch (requestData.eventType) {
      case 'playback_start':
        result = await handlePlaybackStart(requestData);
        break;
      case 'playback_progress':
        result = await handlePlaybackProgress(requestData);
        break;
      case 'playback_end':
        result = await handlePlaybackEnd(requestData);
        break;
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid event type' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
    
    // Return the result
    return new Response(
      JSON.stringify(result),
      { status: result.success ? 200 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error('Unexpected error processing analytics event:', error);
    
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
