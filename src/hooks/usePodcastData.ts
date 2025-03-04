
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
          explicit, view_count, type, image_url, author, 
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
      
      // Get the IDs of all episodes in this podcast
      const episodeIds = data.episodes.map((episode: { id: string }) => episode.id);
      
      // Get analytics data for all episodes
      let totalListens = 0;
      let totalDownloads = 0;
      let totalListeningTime = 0;
      let analyticsData: { date: string; views: number; downloads: number; listeningTime: number }[] = [];
      
      if (episodeIds.length > 0) {
        // Get aggregated analytics from daily_episode_analytics table
        const { data: dailyAnalytics, error: analyticsError } = await supabase
          .from('daily_episode_analytics')
          .select('date, play_count, total_listening_time')
          .in('episode_id', episodeIds);
        
        if (!analyticsError && dailyAnalytics) {
          // Calculate totals
          dailyAnalytics.forEach(day => {
            totalListens += day.play_count || 0;
            totalListeningTime += day.total_listening_time || 0;
          });
          
          // Group analytics by date for the chart
          const groupedAnalytics = dailyAnalytics.reduce((acc: any, curr) => {
            const date = curr.date;
            if (!acc[date]) {
              acc[date] = { date, views: 0, downloads: 0, listeningTime: 0 };
            }
            acc[date].views += curr.play_count || 0;
            acc[date].listeningTime += curr.total_listening_time || 0;
            return acc;
          }, {});
          
          analyticsData = Object.values(groupedAnalytics);
          
          // Sort analytics by date
          analyticsData.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
        }
        
        // Get episode view counts and listening time as a fallback
        if (totalListens === 0) {
          const { data: episodes, error: episodesError } = await supabase
            .from('episodes')
            .select('view_count, duration')
            .in('id', episodeIds);
            
          if (!episodesError && episodes) {
            episodes.forEach(episode => {
              totalListens += episode.view_count || 0;
              // Use duration as a proxy for listening time if no analytics data
              if (totalListeningTime === 0) {
                totalListeningTime += episode.duration || 0;
              }
            });
          }
        }
      }
      
      // Map the episodes data to include the necessary fields for display
      const mappedEpisodes = data.episodes.map((episode: any) => ({
        ...episode,
        episodeNumber: episode.episode_number,
        publishDate: episode.publish_date,
        podcastId: episode.podcast_id,
        listens: episode.view_count || 0,
        downloads: 0, // Default value as we don't track this yet
        listeningTime: episode.duration || 0,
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
        // Include analytics data
        totalListens,
        totalDownloads,
        totalListeningTime,
        analytics: {
          views: analyticsData.map(day => ({ date: day.date, value: day.views })),
          downloads: analyticsData.map(day => ({ date: day.date, value: day.downloads })),
          listeningTime: analyticsData.map(day => ({ date: day.date, value: day.listeningTime }))
        }
      };
    },
    enabled: isValidIdentifier,
    meta: {
      errorMessage: "Failed to load podcast details"
    }
  });
};
