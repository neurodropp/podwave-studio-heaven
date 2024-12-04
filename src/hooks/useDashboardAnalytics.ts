import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useDashboardAnalytics = () => {
  return useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data: episodes } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            publisher_id,
            publishers (
              user_id
            )
          )
        `)
        .eq('podcasts.publishers.user_id', session.user.id);

      if (!episodes?.length) return [];

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      }).reverse();

      return last7Days.map(date => ({
        date,
        views: Math.floor(Math.random() * 100),
        downloads: Math.floor(Math.random() * 50),
        listeningTime: Math.floor(Math.random() * 3600),
      }));
    }
  });
};