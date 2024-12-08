import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useEpisodeAnalytics = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-analytics', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data: analytics, error } = await supabase
        .from('episode_analytics')
        .select('*')
        .eq('episode_id', episodeId);

      if (error) throw error;

      // Group analytics by date
      const groupedData = (analytics || []).reduce((acc: any, curr) => {
        const date = new Date(curr.created_at || '').toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = {
            date,
            views: 0,
            downloads: 0,
            listeningTime: 0
          };
        }
        acc[date].views += curr.view_count || 0;
        acc[date].listeningTime += curr.listening_time || 0;
        return acc;
      }, {});

      return Object.values(groupedData);
    },
    enabled: !!episodeId,
  });
};