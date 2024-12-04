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
        .select('id')
        .eq('user_id', session.user.id);

      if (!userPublishers?.length) return [];

      const publisherIds = userPublishers.map(pub => pub.id);

      const { data: podcastsData, error: podcastsError } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .in('publisher_id', publisherIds);

      if (podcastsError) throw podcastsError;

      return podcastsData?.map(podcast => ({
        id: podcast.id,
        title: podcast.title,
        description: podcast.short_description || podcast.description,
        coverImage: podcast.cover_image_url || '/placeholder.svg',
        episodeCount: podcast.episodes?.length || 0,
        totalListens: 0,
        totalDownloads: 0,
        totalListeningTime: podcast.episodes?.reduce((acc: number, episode: any) => 
          acc + (episode.duration || 0), 0) || 0
      })) || [];
    }
  });
};