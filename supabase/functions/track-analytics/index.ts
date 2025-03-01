
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.46.1";

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client with service role for direct database access
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Supported event types
type EventType = 'playback_start' | 'playback_progress' | 'playback_end';

// Event payload structure
interface AnalyticsEvent {
  eventType: EventType;
  episodeId: string;
  sessionId: string;
  userId?: string;
  position?: number;
  duration?: number;
  progressPoints?: Array<{ position: number; timestamp: string }>;
}

// Validate the incoming event
function validateEvent(event: AnalyticsEvent): string | null {
  if (!event.eventType) return "Missing eventType";
  if (!event.episodeId) return "Missing episodeId";
  if (!event.sessionId) return "Missing sessionId";
  
  // Validate specific event type requirements
  if (event.eventType === 'playback_progress' || event.eventType === 'playback_end') {
    if (typeof event.position !== 'number') return "Missing or invalid position";
    if (typeof event.duration !== 'number') return "Missing or invalid duration";
  }
  
  return null; // Event is valid
}

// Handle playback start event
async function handlePlaybackStart(event: AnalyticsEvent) {
  try {
    // Create a new playback session
    const { error } = await supabaseAdmin
      .from('playback_sessions')
      .insert({
        episode_id: event.episodeId,
        session_id: event.sessionId,
        user_id: event.userId || null,
        progress_points: [],
      });
    
    if (error) throw error;
    
    // Also increment view count in episodes table
    await supabaseAdmin.rpc('increment_episode_view_count', { 
      p_episode_id: event.episodeId 
    });
    
    return { success: true };
  } catch (err) {
    console.error("Error tracking playback start:", err);
    return { success: false, error: err.message };
  }
}

// Handle playback progress event
async function handlePlaybackProgress(event: AnalyticsEvent) {
  try {
    if (!event.position || !event.duration) {
      throw new Error("Missing position or duration for progress event");
    }
    
    // Get the latest session for this episode and session ID
    const { data, error } = await supabaseAdmin
      .from('playback_sessions')
      .select('id, progress_points')
      .eq('episode_id', event.episodeId)
      .eq('session_id', event.sessionId)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);
    
    if (error) throw error;
    
    if (data && data.length > 0) {
      const sessionId = data[0].id;
      const existingPoints = data[0].progress_points || [];
      
      // Add new progress point
      const newPoint = {
        position: event.position,
        timestamp: new Date().toISOString()
      };
      
      const updatedPoints = [...existingPoints, newPoint];
      
      // Update the session with the new progress point and last position
      const { error: updateError } = await supabaseAdmin
        .from('playback_sessions')
        .update({
          progress_points: updatedPoints,
          last_position: event.position,
          duration: Math.max(event.position, 0)
        })
        .eq('id', sessionId);
        
      if (updateError) throw updateError;
    } else {
      // If no active session exists, create one
      await handlePlaybackStart(event);
      // Then recursively call this function again
      return handlePlaybackProgress(event);
    }
    
    return { success: true };
  } catch (err) {
    console.error("Error tracking playback progress:", err);
    return { success: false, error: err.message };
  }
}

// Handle playback end event
async function handlePlaybackEnd(event: AnalyticsEvent) {
  try {
    if (!event.position || !event.duration) {
      throw new Error("Missing position or duration for end event");
    }
    
    // Find the open session
    const { data, error } = await supabaseAdmin
      .from('playback_sessions')
      .select('id')
      .eq('episode_id', event.episodeId)
      .eq('session_id', event.sessionId)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);
    
    if (error) throw error;
    
    if (data && data.length > 0) {
      // Calculate completion percentage
      const completionPercentage = event.duration > 0 ? (event.position / event.duration) * 100 : 0;
      
      // Mark session as ended
      const { error: updateError } = await supabaseAdmin
        .from('playback_sessions')
        .update({
          ended_at: new Date().toISOString(),
          last_position: event.position,
          duration: Math.max(event.position, 0),
          completion_percentage: completionPercentage
        })
        .eq('id', data[0].id);
        
      if (updateError) throw updateError;
    } else {
      // If no session exists, we'll create one and mark it as ended immediately
      const { error: insertError } = await supabaseAdmin
        .from('playback_sessions')
        .insert({
          episode_id: event.episodeId,
          session_id: event.sessionId,
          user_id: event.userId || null,
          last_position: event.position,
          duration: Math.max(event.position, 0),
          completion_percentage: event.duration > 0 ? (event.position / event.duration) * 100 : 0,
          ended_at: new Date().toISOString(),
        });
        
      if (insertError) throw insertError;
    }
    
    return { success: true };
  } catch (err) {
    console.error("Error tracking playback end:", err);
    return { success: false, error: err.message };
  }
}

// Process the analytics event based on its type
async function processEvent(event: AnalyticsEvent) {
  try {
    console.log(`Processing ${event.eventType} event for episode ${event.episodeId}`);
    
    // Handle different event types
    switch (event.eventType) {
      case 'playback_start':
        return await handlePlaybackStart(event);
      case 'playback_progress':
        return await handlePlaybackProgress(event);
      case 'playback_end':
        return await handlePlaybackEnd(event);
      default:
        return { success: false, error: `Unknown event type: ${event.eventType}` };
    }
  } catch (error) {
    console.error("Error processing event:", error);
    return { success: false, error: error.message };
  }
}

// Rate limiting checks (simplified version)
const rateLimits = new Map<string, { count: number, timestamp: number }>();

function isRateLimited(sessionId: string): boolean {
  const now = Date.now();
  const limit = rateLimits.get(sessionId);
  
  // Clean up old entries (older than 1 minute)
  if (limit && now - limit.timestamp > 60000) {
    rateLimits.delete(sessionId);
    return false;
  }
  
  // Rate limit: 10 requests per minute per session
  if (limit && limit.count >= 10 && now - limit.timestamp < 60000) {
    return true;
  }
  
  // Update or create new rate limit entry
  if (limit) {
    rateLimits.set(sessionId, { count: limit.count + 1, timestamp: limit.timestamp });
  } else {
    rateLimits.set(sessionId, { count: 1, timestamp: now });
  }
  
  return false;
}

// Main request handler
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("Received analytics event:", JSON.stringify(body));
    
    // Basic validation
    if (!body || typeof body !== 'object') {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid request body" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Validate event
    const validationError = validateEvent(body as AnalyticsEvent);
    if (validationError) {
      return new Response(
        JSON.stringify({ success: false, error: validationError }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const event = body as AnalyticsEvent;
    
    // Apply rate limiting
    if (isRateLimited(event.sessionId)) {
      return new Response(
        JSON.stringify({ success: false, error: "Rate limit exceeded" }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Process the event
    const result = await processEvent(event);
    
    // Return response
    return new Response(
      JSON.stringify(result),
      { status: result.success ? 200 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error("Error in track-analytics function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
