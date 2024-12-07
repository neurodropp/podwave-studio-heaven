import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useAudioAnalytics = (episodeId: string) => {
  const updateAnalytics = useCallback(async (listeningTime: number, lastPosition: number) => {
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
  }, [episodeId]);

  return { updateAnalytics };
};