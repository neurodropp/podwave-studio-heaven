
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/utils/analyticsUtils";

// Track when a user starts playing an episode
export const trackPlaybackStart = async (episodeId: string): Promise<void> => {
  try {
    // Get anonymous session ID from localStorage
    const sessionId = getSessionId();
    
    // Get user ID if authenticated
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    
    // Send event to analytics endpoint
    const { error } = await supabase.functions.invoke("track-analytics", {
      body: {
        eventType: 'playback_start',
        episodeId,
        sessionId,
        userId
      }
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
    
    // Get user ID if authenticated
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    
    // Send progress event to analytics endpoint
    const { error } = await supabase.functions.invoke("track-analytics", {
      body: {
        eventType: 'playback_progress',
        episodeId,
        sessionId,
        userId,
        position,
        duration
      }
    });
    
    if (error) {
      console.error("Error tracking playback progress:", error);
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
    
    // Get user ID if authenticated
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    
    // Send end event to analytics endpoint
    const { error } = await supabase.functions.invoke("track-analytics", {
      body: {
        eventType: 'playback_end',
        episodeId,
        sessionId,
        userId,
        position,
        duration
      }
    });
    
    if (error) {
      console.error("Error tracking playback end:", error);
    }
  } catch (err) {
    console.error("Failed to track playback end:", err);
  }
};

// Track engagement metrics (such as clicking or scrubbing)
export const trackEngagementEvent = async (
  episodeId: string,
  eventType: 'seek' | 'rate_change' | 'volume_change' | 'play_pause' | 'share' | 'download',
  details?: Record<string, any>
): Promise<void> => {
  try {
    const sessionId = getSessionId();
    
    // Get user ID if authenticated
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    
    // Send engagement event to analytics endpoint
    const { error } = await supabase.functions.invoke("track-analytics", {
      body: {
        eventType: 'engagement',
        engagementType: eventType,
        episodeId,
        sessionId,
        userId,
        details
      }
    });
    
    if (error) {
      console.error(`Error tracking ${eventType} event:`, error);
    }
  } catch (err) {
    console.error(`Failed to track ${eventType} event:`, err);
  }
};
