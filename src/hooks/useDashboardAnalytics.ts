
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Define the type for analytics data points
export interface DashboardAnalyticsDataPoint {
  date: string;
  views: number;
  downloads: number;
  listeningTime: number;
}

export const useDashboardAnalytics = () => {
  return useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      // Get all episodes from user's podcasts
      const { data: analytics, error } = await supabase
        .from('episode_analytics')
        .select(`
          episode_id,
          view_count,
          listening_time,
          created_at,
          episodes!inner (
            podcast_id,
            podcasts!inner (
              publisher_id,
              publishers!inner (
                user_id
              )
            )
          )
        `)
        .eq('episodes.podcasts.publishers.user_id', session.user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Group analytics by date
      const groupedData = analytics.reduce((acc: Record<string, DashboardAnalyticsDataPoint>, curr) => {
        const date = new Date(curr.created_at).toISOString().split('T')[0];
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

      return Object.values(groupedData) as DashboardAnalyticsDataPoint[];
    }
  });
};
