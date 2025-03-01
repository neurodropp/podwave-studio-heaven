
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface AnalyticsDataPoint {
  date: string;
  views: number;
  downloads: number;
  listeningTime: number;
}

export const useEpisodeAnalytics = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-analytics', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      // First try to get data from daily_episode_analytics (new system)
      const { data: dailyAnalytics, error: dailyError } = await supabase
        .from('daily_episode_analytics')
        .select('*')
        .eq('episode_id', episodeId)
        .order('date', { ascending: true });

      // If new analytics exist, use them
      if (dailyAnalytics && dailyAnalytics.length > 0) {
        // Convert to the format expected by existing components
        return dailyAnalytics.map(day => ({
          date: day.date,
          views: day.play_count || 0,
          downloads: 0, // We don't track downloads in the new system yet
          listeningTime: day.total_listening_time || 0
        }));
      }

      // Fallback to legacy analytics
      const { data: analytics, error } = await supabase
        .from('episode_analytics')
        .select('*')
        .eq('episode_id', episodeId);

      if (error) throw error;

      // Group analytics by date
      const groupedData = (analytics || []).reduce((acc: Record<string, AnalyticsDataPoint>, curr) => {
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

      // If no analytics data is found, provide a basic structure based on episode data
      if (Object.keys(groupedData).length === 0) {
        const { data: episode, error: episodeError } = await supabase
          .from('episodes')
          .select('view_count, duration, publish_date')
          .eq('id', episodeId)
          .single();
          
        if (!episodeError && episode) {
          const publishDate = new Date(episode.publish_date).toISOString().split('T')[0];
          groupedData[publishDate] = {
            date: publishDate,
            views: episode.view_count || 0,
            downloads: 0,
            listeningTime: episode.duration || 0
          };
        }
      }

      return Object.values(groupedData);
    },
    enabled: !!episodeId,
  });
};

export const useEpisodeRetention = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-retention', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data, error } = await supabase
        .from('episode_retention')
        .select('segment_start, segment_end, listener_count, retention_rate')
        .eq('episode_id', episodeId)
        .order('segment_start', { ascending: true });

      if (error) throw error;

      return data || [];
    },
    enabled: !!episodeId,
  });
};

export const useEpisodeCompletionStats = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-completion', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      // Get the episode duration first
      const { data: episode, error: episodeError } = await supabase
        .from('episodes')
        .select('duration, view_count')
        .eq('id', episodeId)
        .single();

      if (episodeError) throw episodeError;
      
      // Get completion data from playback sessions
      const { data, error } = await supabase
        .from('playback_sessions')
        .select('last_position, session_id, user_id')
        .eq('episode_id', episodeId)
        .not('ended_at', 'is', null);

      if (error) throw error;

      // Calculate completion metrics
      const totalSessions = data?.length || 0;
      const episodeDuration = episode?.duration || 0;
      
      if (totalSessions === 0 || episodeDuration === 0) {
        return {
          averageCompletion: 0,
          completionDistribution: {
            '0-25%': 0,
            '25-50%': 0,
            '50-75%': 0,
            '75-100%': 0
          },
          // If no playback data, at least use the view count as a proxy for unique listeners
          uniqueListeners: episode?.view_count || 0,
          totalSessions: totalSessions || episode?.view_count || 0
        };
      }

      // Calculate completion percentage for each session
      const completions = data.map(session => {
        const percentage = (session.last_position / episodeDuration) * 100;
        return Math.min(100, percentage);
      });

      // Calculate average completion
      const averageCompletion = completions.reduce((sum, p) => sum + p, 0) / totalSessions;

      // Calculate completion distribution
      const completionDistribution = {
        '0-25%': completions.filter(p => p >= 0 && p < 25).length,
        '25-50%': completions.filter(p => p >= 25 && p < 50).length,
        '50-75%': completions.filter(p => p >= 50 && p < 75).length,
        '75-100%': completions.filter(p => p >= 75 && p <= 100).length
      };

      // Count unique listeners
      const uniqueIdentifiers = new Set();
      data?.forEach(session => {
        if (session.user_id) {
          uniqueIdentifiers.add(session.user_id);
        } else if (session.session_id) {
          uniqueIdentifiers.add(session.session_id);
        }
      });

      const uniqueListeners = uniqueIdentifiers.size || episode?.view_count || 0;

      return {
        averageCompletion,
        completionDistribution,
        uniqueListeners,
        totalSessions
      };
    },
    enabled: !!episodeId,
  });
};
