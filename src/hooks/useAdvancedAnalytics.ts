
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface EngagementScore {
  date: string;
  score: number;
  completionWeight: number;
  interactionWeight: number;
  retentionWeight: number;
}

export interface PredictionData {
  predictionDate: string;
  predictedPlays: number;
  predictedCompletion: number;
  confidenceScore: number;
  actualPlays?: number;
}

export interface AnomalyData {
  date: string;
  metricName: string;
  expectedValue: number;
  actualValue: number;
  deviationPercentage: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isPositive: boolean;
}

export interface CohortData {
  cohortDate: string;
  uniqueListeners: number;
  episodeCount: number;
  totalListenTime: number;
  retentionWeeks: number[];
}

export interface PerformanceSummary {
  totalPlays: number;
  avgCompletion: number;
  totalListeningTime: number;
  avgEngagementScore: number;
  recentPerformance: {
    date: string;
    playCount: number;
    averageCompletion: number;
  }[];
}

// Hook to get engagement scores for an episode
export const useEpisodeEngagement = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-engagement', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data, error } = await supabase
        .from('engagement_scores')
        .select('date, engagement_score, completion_weight, interaction_weight, retention_weight')
        .eq('episode_id', episodeId)
        .order('date', { ascending: false });

      if (error) throw error;

      return (data || []).map(score => ({
        date: score.date,
        score: score.engagement_score,
        completionWeight: score.completion_weight,
        interactionWeight: score.interaction_weight,
        retentionWeight: score.retention_weight
      })) as EngagementScore[];
    },
    enabled: !!episodeId,
  });
};

// Hook to get predictions for an episode
export const useEpisodePredictions = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-predictions', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data, error } = await supabase
        .from('episode_predictions')
        .select('prediction_date, predicted_plays, predicted_completion, confidence_score, actual_plays')
        .eq('episode_id', episodeId)
        .order('prediction_date', { ascending: false });

      if (error) throw error;

      return (data || []).map(prediction => ({
        predictionDate: prediction.prediction_date,
        predictedPlays: prediction.predicted_plays,
        predictedCompletion: prediction.predicted_completion,
        confidenceScore: prediction.confidence_score,
        actualPlays: prediction.actual_plays
      })) as PredictionData[];
    },
    enabled: !!episodeId,
  });
};

// Hook to get anomalies for an episode
export const useEpisodeAnomalies = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-anomalies', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data, error } = await supabase
        .from('analytics_anomalies')
        .select('anomaly_date, metric_name, expected_value, actual_value, deviation_percentage, severity, is_positive')
        .eq('episode_id', episodeId)
        .order('anomaly_date', { ascending: false });

      if (error) throw error;

      return (data || []).map(anomaly => ({
        date: anomaly.anomaly_date,
        metricName: anomaly.metric_name,
        expectedValue: anomaly.expected_value,
        actualValue: anomaly.actual_value,
        deviationPercentage: anomaly.deviation_percentage,
        severity: anomaly.severity as 'low' | 'medium' | 'high' | 'critical',
        isPositive: anomaly.is_positive
      })) as AnomalyData[];
    },
    enabled: !!episodeId,
  });
};

// Hook to get cohort data related to an episode
export const useEpisodeCohorts = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-cohorts', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      // We need to query the playback_sessions first to get the relevant cohorts
      const { data: sessionData, error: sessionError } = await supabase
        .from('playback_sessions')
        .select('user_id, session_id')
        .eq('episode_id', episodeId)
        .not('ended_at', 'is', null);

      if (sessionError) throw sessionError;

      if (!sessionData?.length) return [];

      // Extract unique user_ids and session_ids
      const userIds = sessionData.filter(s => s.user_id).map(s => s.user_id);
      const sessionIds = sessionData.filter(s => s.session_id).map(s => s.session_id);

      // Query cohorts with these identifiers
      const { data, error } = await supabase
        .from('listener_cohorts')
        .select('cohort_date, episode_count, total_listen_time, retention_weeks')
        .or(`user_id.in.(${userIds.join(',')}),session_id.in.(${sessionIds.join(',')})`);

      if (error) throw error;

      // Group by cohort date and aggregate
      const cohortMap = new Map<string, CohortData>();
      
      (data || []).forEach(cohort => {
        const date = cohort.cohort_date;
        if (!cohortMap.has(date)) {
          cohortMap.set(date, {
            cohortDate: date,
            uniqueListeners: 0,
            episodeCount: 0,
            totalListenTime: 0,
            retentionWeeks: []
          });
        }
        
        const existing = cohortMap.get(date)!;
        existing.uniqueListeners++;
        existing.episodeCount += cohort.episode_count;
        existing.totalListenTime += cohort.total_listen_time;
        
        // Merge retention weeks arrays
        const allWeeks = [...existing.retentionWeeks, ...cohort.retention_weeks];
        existing.retentionWeeks = [...new Set(allWeeks)]; // Remove duplicates
      });
      
      return Array.from(cohortMap.values());
    },
    enabled: !!episodeId,
  });
};

// Hook to get performance summary for an episode
export const useEpisodePerformanceSummary = (episodeId: string | undefined) => {
  return useQuery({
    queryKey: ['episode-performance-summary', episodeId],
    queryFn: async () => {
      if (!episodeId) throw new Error('Episode ID is required');

      const { data, error } = await supabase
        .rpc('get_episode_performance_summary', { p_episode_id: episodeId });

      if (error) throw error;

      if (!data) {
        // Fallback to direct query if materialized view isn't available
        const { data: summaryData, error: summaryError } = await supabase
          .from('episode_performance_summary')
          .select('total_plays, avg_completion, total_listening_time, avg_engagement_score, recent_performance')
          .eq('episode_id', episodeId)
          .single();

        if (summaryError) {
          console.error("Fallback query error:", summaryError);
          return {
            totalPlays: 0,
            avgCompletion: 0,
            totalListeningTime: 0,
            avgEngagementScore: 0,
            recentPerformance: []
          };
        }

        return {
          totalPlays: summaryData.total_plays || 0,
          avgCompletion: summaryData.avg_completion || 0,
          totalListeningTime: summaryData.total_listening_time || 0, 
          avgEngagementScore: summaryData.avg_engagement_score || 0,
          recentPerformance: (summaryData.recent_performance || []).map((p: any) => ({
            date: p.date,
            playCount: p.play_count,
            averageCompletion: p.average_completion
          }))
        };
      }

      return {
        totalPlays: data.total_plays || 0,
        avgCompletion: data.avg_completion || 0,
        totalListeningTime: data.total_listening_time || 0,
        avgEngagementScore: data.avg_engagement_score || 0,
        recentPerformance: (data.recent_performance || []).map((p: any) => ({
          date: p.date,
          playCount: p.play_count,
          averageCompletion: p.average_completion
        }))
      } as PerformanceSummary;
    },
    enabled: !!episodeId,
  });
};
