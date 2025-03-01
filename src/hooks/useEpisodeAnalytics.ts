
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AnalyticsDataPoint {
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
          views: day.play_count,
          downloads: 0, // We don't track downloads in the new system yet
          listeningTime: day.total_listening_time
        }));
      }

      // Fallback to legacy analytics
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
        .select('duration')
        .eq('id', episodeId)
        .single();

      if (episodeError) throw episodeError;
      
      // Get completion data from playback sessions
      const { data, error } = await supabase
        .from('playback_sessions')
        .select('last_position')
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
          uniqueListeners: 0,
          totalSessions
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
      const { data: uniqueData, error: uniqueError } = await supabase
        .from('playback_sessions')
        .select('user_id, session_id')
        .eq('episode_id', episodeId)
        .not('ended_at', 'is', null);

      if (uniqueError) throw uniqueError;

      // Count unique by user_id or session_id
      const uniqueListeners = new Set();
      uniqueData?.forEach(session => {
        if (session.user_id) {
          uniqueListeners.add(session.user_id);
        } else {
          uniqueListeners.add(session.session_id);
        }
      });

      return {
        averageCompletion,
        completionDistribution,
        uniqueListeners: uniqueListeners.size,
        totalSessions
      };
    },
    enabled: !!episodeId,
  });
};
