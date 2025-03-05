
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const usePodcastData = (identifier: string | undefined, isIdQuery: boolean = false) => {
  const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier || '');
  const isValidIdentifier = isIdQuery ? isValidUUID : !!identifier;

  return useQuery({
    queryKey: ["podcast", identifier],
    queryFn: async () => {
      if (!isValidIdentifier) {
        throw new Error(isIdQuery ? "Invalid podcast ID format" : "Invalid podcast slug");
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      console.log('Fetching podcast data for:', identifier);
      
      // Get the podcast data with all episode fields
      let query = supabase.from('podcasts').select(`
        *,
        publisher:publishers(id, name, slug),
        episodes(
          id, title, description, audio_url, duration, 
          episode_number, season_number, publish_date, 
          explicit, type, image_url, author, 
          publisher_name, created_at, updated_at, slug
        )
      `);

      if (isIdQuery) {
        // Query by ID if it's a legacy route
        query = query.eq('id', identifier);
      } else {
        // Query by slug for new routes
        query = query.eq('slug', identifier);
      }
      
      const { data, error } = await query.single();
      
      if (error) {
        console.error('Error fetching podcast:', error);
        throw error;
      }
      
      if (!data) {
        console.error('No podcast found for:', identifier);
        throw new Error('Podcast not found');
      }
      
      console.log('Fetched podcast data:', data);
      console.log('Episodes count:', data.episodes?.length || 0);
      
      // Map the episodes data to include the necessary fields for display
      const mappedEpisodes = data.episodes.map((episode: any) => ({
        ...episode,
        episodeNumber: episode.episode_number,
        publishDate: episode.publish_date,
        podcastId: data.id,
        listens: 0, // Default value - no analytics
        downloads: 0, // Default value - no analytics
        listeningTime: episode.duration || 0, // Use duration as fallback
      }));
      
      console.log('Mapped episodes:', mappedEpisodes);
      
      return {
        ...data,
        explicit: data.explicit ? 'true' : 'false',
        publisherId: data.publisher_id,
        coverImageUrl: data.cover_image_url,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        shortDescription: data.short_description,
        // Include mapped episodes for proper display
        episodes: mappedEpisodes,
        // Include default analytics data
        totalListens: 0,
        totalDownloads: 0,
        totalListeningTime: 0,
        analytics: {
          views: [],
          downloads: [],
          listeningTime: []
        }
      };
    },
    enabled: isValidIdentifier,
    meta: {
      errorMessage: "Failed to load podcast details"
    }
  });
};
