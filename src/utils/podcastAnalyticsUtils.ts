
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/utils/analyticsUtils";

// Track when a user starts playing an episode
export const trackPlaybackStart = async (episodeId: string): Promise<void> => {
  try {
    // Get anonymous session ID from localStorage
    const sessionId = getSessionId();
    
    // Create a new playback session
    const { error } = await supabase
      .from('playback_sessions')
      .insert({
        episode_id: episodeId,
        session_id: sessionId,
        progress_points: [],
      });
    
    if (error) {
      console.error("Error tracking playback start:", error);
    }
  } catch (err) {
    console.error("Failed to track playback start:", err);
  }
};

// Track playback progress at regular intervals
export const trackPlaybackProgress = async (
  episodeId: string, 
  position: number, 
  duration: number
): Promise<void> => {
  try {
    const sessionId = getSessionId();
    
    // Get the latest session for this episode and session ID
    const { data, error } = await supabase
      .from('playback_sessions')
      .select('id, progress_points')
      .eq('episode_id', episodeId)
      .eq('session_id', sessionId)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);
    
    if (error) {
      console.error("Error retrieving playback session:", error);
      return;
    }
    
    if (data && data.length > 0) {
      const sessionId = data[0].id;
      const existingPoints = data[0].progress_points || [];
      
      // Add new progress point
      const newPoint = {
        position: position,
        timestamp: new Date().toISOString()
      };
      
      const updatedPoints = [...existingPoints, newPoint];
      
      // Update the session with the new progress point and last position
      await supabase
        .from('playback_sessions')
        .update({
          progress_points: updatedPoints,
          last_position: position,
          duration: Math.max(position, 0) // Ensure we record at least some duration
        })
        .eq('id', sessionId);
    }
  } catch (err) {
    console.error("Failed to track playback progress:", err);
  }
};

// Track when a user finishes or stops playing an episode
export const trackPlaybackEnd = async (
  episodeId: string, 
  position: number, 
  duration: number
): Promise<void> => {
  try {
    const sessionId = getSessionId();
    
    // Find the open session
    const { data, error } = await supabase
      .from('playback_sessions')
      .select('id')
      .eq('episode_id', episodeId)
      .eq('session_id', sessionId)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);
    
    if (error) {
      console.error("Error retrieving session for end:", error);
      return;
    }
    
    if (data && data.length > 0) {
      // Calculate completion percentage
      const completionPercentage = duration > 0 ? (position / duration) * 100 : 0;
      
      // Mark session as ended
      await supabase
        .from('playback_sessions')
        .update({
          ended_at: new Date().toISOString(),
          last_position: position,
          duration: Math.max(position, 0),
          completion_percentage: completionPercentage
        })
        .eq('id', data[0].id);
    }
  } catch (err) {
    console.error("Failed to track playback end:", err);
  }
};
