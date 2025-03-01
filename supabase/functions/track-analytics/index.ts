
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

console.log('Analytics tracking function started')

// Set up Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
const supabase = createClient(supabaseUrl, supabaseServiceKey)

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { 
      eventType, 
      episodeId, 
      sessionId, 
      userId, 
      position,
      duration,
      engagementType,
      details
    } = await req.json()

    // Validate required fields based on event type
    if (!eventType || !episodeId || !sessionId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Process based on event type
    if (eventType === 'playback_start') {
      // Create a playback session
      const { data: session, error: sessionError } = await supabase
        .from('playback_sessions')
        .insert({
          episode_id: episodeId,
          user_id: userId || null,
          session_id: sessionId,
          started_at: new Date().toISOString(),
          last_position: 0,
          progress_points: []
        })
        .select()
        .single()

      if (sessionError) {
        console.error('Error creating playback session:', sessionError)
        throw sessionError
      }

      // Increment episode view count using the safe function
      await supabase.rpc('increment_episode_view_count', {
        p_episode_id: episodeId
      })

      console.log('Playback session started:', session.id)
    } 
    else if (eventType === 'playback_progress') {
      if (position === undefined) {
        return new Response(
          JSON.stringify({ error: 'Missing position for progress event' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
      }

      // Find active session
      const { data: sessions, error: sessionError } = await supabase
        .from('playback_sessions')
        .select('*')
        .eq('episode_id', episodeId)
        .eq('session_id', sessionId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1)

      if (sessionError) {
        console.error('Error finding playback session:', sessionError)
        throw sessionError
      }

      if (sessions && sessions.length > 0) {
        const session = sessions[0]
        const progressPoints = session.progress_points || []

        // Add current position to progress points
        progressPoints.push({
          position,
          timestamp: new Date().toISOString()
        })

        // Update session with current position and progress
        const { error: updateError } = await supabase
          .from('playback_sessions')
          .update({
            last_position: position,
            progress_points: progressPoints,
            updated_at: new Date().toISOString()
          })
          .eq('id', session.id)

        if (updateError) {
          console.error('Error updating playback session:', updateError)
          throw updateError
        }

        console.log('Playback progress updated:', session.id, 'position:', position)
      } else {
        console.log('No active session found for progress update')
      }
    } 
    else if (eventType === 'playback_end') {
      if (position === undefined) {
        return new Response(
          JSON.stringify({ error: 'Missing position for end event' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
      }

      // Find active session
      const { data: sessions, error: sessionError } = await supabase
        .from('playback_sessions')
        .select('*')
        .eq('episode_id', episodeId)
        .eq('session_id', sessionId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1)

      if (sessionError) {
        console.error('Error finding playback session:', sessionError)
        throw sessionError
      }

      if (sessions && sessions.length > 0) {
        const session = sessions[0]
        const startedAt = new Date(session.started_at)
        const endedAt = new Date()
        const durationInSeconds = Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)

        // Calculate completion percentage
        const episodeDuration = duration || 0
        const completionPercentage = episodeDuration > 0 
          ? Math.min(100, (position / episodeDuration) * 100) 
          : 0

        // Update session with end information
        const { error: updateError } = await supabase
          .from('playback_sessions')
          .update({
            ended_at: endedAt.toISOString(),
            last_position: position,
            duration: durationInSeconds,
            completion_percentage: completionPercentage,
            updated_at: endedAt.toISOString()
          })
          .eq('id', session.id)

        if (updateError) {
          console.error('Error updating playback session:', updateError)
          throw updateError
        }

        console.log('Playback session ended:', session.id, 'position:', position, 'duration:', durationInSeconds)
      } else {
        console.log('No active session found for end event')
      }
    }
    else if (eventType === 'engagement') {
      if (!engagementType) {
        return new Response(
          JSON.stringify({ error: 'Missing engagement type' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
      }
      
      // Find active session for this episode
      const { data: sessions, error: sessionError } = await supabase
        .from('playback_sessions')
        .select('id')
        .eq('episode_id', episodeId)
        .eq('session_id', sessionId)
        .order('started_at', { ascending: false })
        .limit(1)

      if (sessionError) {
        console.error('Error finding session for engagement:', sessionError)
        throw sessionError
      }
      
      const sessionId = sessions && sessions.length > 0 ? sessions[0].id : null
      
      // Log the engagement event
      const { error: engagementError } = await supabase
        .from('episode_engagement_events')
        .insert({
          episode_id: episodeId,
          user_id: userId || null,
          session_id: sessionId,
          playback_session_id: sessionId,
          event_type: engagementType,
          event_details: details || {},
          event_timestamp: new Date().toISOString()
        })
      
      if (engagementError) {
        console.error('Error logging engagement event:', engagementError)
        throw engagementError
      }
      
      console.log('Engagement event logged:', engagementType, 'for episode:', episodeId)
    }

    // Return success response
    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    console.error('Error processing analytics:', error)
    
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
