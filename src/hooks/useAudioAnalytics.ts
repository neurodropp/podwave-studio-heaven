
import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { getSessionId } from '@/utils/analyticsUtils';

export const useAudioAnalytics = (episodeId: string) => {
  const [currentSession, setCurrentSession] = useState<string | null>(null);
  const [playbackStartTime, setPlaybackStartTime] = useState<Date | null>(null);
  const [progressPoints, setProgressPoints] = useState<Array<{ position: number; timestamp: string }>>([]);

  // Start a new playback session
  const startPlaybackSession = useCallback(async () => {
    if (!episodeId) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const sessionId = getSessionId();
      
      const { data, error } = await supabase
        .from('playback_sessions')
        .insert({
          episode_id: episodeId,
          user_id: session?.user?.id || null,
          session_id: sessionId,
          started_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (error) throw error;
      
      // Record view in episode_analytics for backward compatibility
      await supabase
        .from('episode_analytics')
        .insert({
          episode_id: episodeId,
          user_id: session?.user?.id || null,
          view_count: 1,
        });

      setCurrentSession(data.id);
      setPlaybackStartTime(new Date());
      setProgressPoints([]);
      
      return data.id;
    } catch (error) {
      console.error('Error starting playback session:', error);
      return null;
    }
  }, [episodeId]);

  // Record a progress point
  const recordProgressPoint = useCallback((position: number) => {
    if (!currentSession) return;
    
    setProgressPoints(prev => [
      ...prev, 
      { position, timestamp: new Date().toISOString() }
    ]);
  }, [currentSession]);

  // Update session with current progress
  const updatePlaybackProgress = useCallback(async (currentPosition: number) => {
    if (!currentSession || !playbackStartTime) return;

    try {
      const duration = Math.floor((new Date().getTime() - playbackStartTime.getTime()) / 1000);
      
      await supabase
        .from('playback_sessions')
        .update({
          last_position: currentPosition,
          duration: duration,
          progress_points: progressPoints,
        })
        .eq('id', currentSession);
    } catch (error) {
      console.error('Error updating playback progress:', error);
    }
  }, [currentSession, playbackStartTime, progressPoints]);

  // End the current session
  const endPlaybackSession = useCallback(async (finalPosition: number) => {
    if (!currentSession || !playbackStartTime) return;

    try {
      const duration = Math.floor((new Date().getTime() - playbackStartTime.getTime()) / 1000);
      
      await supabase
        .from('playback_sessions')
        .update({
          ended_at: new Date().toISOString(),
          last_position: finalPosition,
          duration: duration,
          progress_points: progressPoints,
        })
        .eq('id', currentSession);

      // Also update episode_analytics for backward compatibility
      const { data: { session } } = await supabase.auth.getSession();
      await supabase
        .from('episode_analytics')
        .upsert({
          episode_id: episodeId,
          user_id: session?.user?.id || null,
          listening_time: duration,
          last_position: finalPosition,
        }, {
          onConflict: 'episode_id,user_id',
        });

      setCurrentSession(null);
      setPlaybackStartTime(null);
      setProgressPoints([]);
    } catch (error) {
      console.error('Error ending playback session:', error);
    }
  }, [currentSession, episodeId, playbackStartTime, progressPoints]);

  // Legacy updateAnalytics for backward compatibility
  const updateAnalytics = useCallback(async (listeningTime: number, lastPosition: number) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // For anonymous users, we only track the view
        const { error } = await supabase
          .from('episode_analytics')
          .insert({
            episode_id: episodeId,
            view_count: 1,
            listening_time: listeningTime,
            last_position: lastPosition,
          });

        if (error) console.error('Error updating anonymous analytics:', error);
        return;
      }

      // For authenticated users, we update their analytics
      const { error } = await supabase
        .from('episode_analytics')
        .upsert({
          episode_id: episodeId,
          user_id: session.user.id,
          listening_time: listeningTime,
          last_position: lastPosition,
        }, {
          onConflict: 'episode_id,user_id',
        });

      if (error) console.error('Error updating user analytics:', error);
    } catch (error) {
      console.error('Error in updateAnalytics:', error);
    }
  }, [episodeId]);

  return { 
    startPlaybackSession,
    recordProgressPoint,
    updatePlaybackProgress,
    endPlaybackSession,
    updateAnalytics, // Legacy method
    hasActiveSession: !!currentSession
  };
};
