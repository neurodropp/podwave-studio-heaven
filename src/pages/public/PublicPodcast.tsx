
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { filterPublishedEpisodes } from "@/utils/dateFilters";
import { useToast } from "@/hooks/use-toast";
import { PublicEpisodeList } from "@/components/episode/PublicEpisodeList";

// Define a more complete episode type that includes all required properties
interface CompleteEpisode {
  id: string;
  title: string;
  description: string;
  audio_url: string;
  publish_date: string;
  duration: number;
  // Add other properties as needed
}

const PublicPodcast = () => {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: podcast, isLoading } = useQuery({
    queryKey: ['public-podcast', id],
    queryFn: async () => {
      if (!id) throw new Error('Podcast ID is required');

      // First fetch the podcast details
      const { data: podcastData, error: podcastError } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', id)
        .single();

      if (podcastError) throw podcastError;
      
      // Then fetch the episodes associated with this podcast
      const { data: episodesData, error: episodesError } = await supabase
        .from('episodes')
        .select('*')
        .eq('podcast_id', id)
        .order('publish_date', { ascending: false });
      
      if (episodesError) throw episodesError;
      
      // Return combined data
      return {
        ...podcastData,
        episodes: episodesData || []
      };
    },
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div>Loading...</div>
      </PublicLayout>
    );
  }

  if (!podcast) {
    return (
      <PublicLayout>
        <div>Podcast not found</div>
      </PublicLayout>
    );
  }

  // Ensure podcast.episodes exists before filtering
  const episodes = podcast.episodes || [];
  
  // Filter episodes to only show those with publish dates in the past
  // Add type assertion to ensure the episodes have the expected shape
  const publishedEpisodes = filterPublishedEpisodes<CompleteEpisode>(episodes);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <img 
            src={podcast.cover_image_url || '/placeholder.svg'} 
            alt={podcast.title}
            className="w-48 h-48 object-cover rounded-lg shadow-md"
          />
          <h1 className="text-3xl font-bold mt-4">{podcast.title}</h1>
          <p className="text-gray-600 mt-2">{podcast.description}</p>
        </div>

        <PublicEpisodeList episodes={publishedEpisodes} />
      </div>
    </PublicLayout>
  );
};

export default PublicPodcast;
