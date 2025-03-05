
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const usePodcastsList = () => {
  return useQuery({
    queryKey: ['podcasts'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data: userPublishers } = await supabase
        .from('publishers')
        .select('id, slug')
        .eq('user_id', session.user.id);

      if (!userPublishers?.length) return [];

      const publisherIds = userPublishers.map(pub => pub.id);

      const { data: podcastsData, error: podcastsError } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (id, duration),
          publisher:publishers (id, slug)
        `)
        .in('publisher_id', publisherIds);

      if (podcastsError) throw podcastsError;

      // Process each podcast to get analytics data
      const processedPodcasts = await Promise.all((podcastsData || []).map(async (podcast) => {
        // Get episode IDs for analytics queries
        const episodeIds = podcast.episodes?.map((ep: any) => ep.id) || [];
        let totalListens = 0;
        let totalDownloads = 0;
        let totalListeningTime = 0;
        
        if (episodeIds.length > 0) {
          // Get analytics data for all episodes
          const { data: analytics, error: analyticsError } = await supabase
            .from('daily_episode_analytics')
            .select('play_count, total_listening_time')
            .in('episode_id', episodeIds);
            
          if (!analyticsError && analytics) {
            analytics.forEach(item => {
              totalListens += item.play_count || 0;
              totalListeningTime += item.total_listening_time || 0;
            });
          }
        }
        
        // Calculate total possible listening time (duration of all episodes)
        const totalPossibleTime = podcast.episodes?.reduce((acc: number, episode: any) => 
          acc + (episode.duration || 0), 0) || 0;
        
        return {
          id: podcast.id,
          title: podcast.title,
          description: podcast.short_description || podcast.description,
          coverImage: podcast.cover_image_url || '/placeholder.svg',
          episodeCount: podcast.episodes?.length || 0,
          totalListens,
          totalDownloads,
          totalListeningTime: Math.max(totalListeningTime, totalPossibleTime),
          // Add slug information
          slug: podcast.slug,
          publisherSlug: podcast.publisher?.slug
        };
      }));

      return processedPodcasts;
    }
  });
};
