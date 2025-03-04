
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

      console.log('Fetching public podcast data for ID:', id);

      // First fetch the podcast details
      const { data: podcastData, error: podcastError } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', id)
        .single();

      if (podcastError) {
        console.error('Error fetching podcast:', podcastError);
        throw podcastError;
      }
      
      if (!podcastData) {
        console.error('No podcast found for ID:', id);
        throw new Error('Podcast not found');
      }
      
      // Then fetch the episodes associated with this podcast
      const { data: episodesData, error: episodesError } = await supabase
        .from('episodes')
        .select('*')
        .eq('podcast_id', id)
        .order('publish_date', { ascending: false });
      
      if (episodesError) {
        console.error('Error fetching episodes:', episodesError);
        throw episodesError;
      }
      
      console.log('Fetched public podcast data:', podcastData);
      console.log('Fetched episodes count:', episodesData?.length || 0);
      
      // Return combined data
      return {
        ...podcastData,
        episodes: episodesData || []
      };
    },
    meta: {
      errorMessage: "Failed to load podcast details"
    }
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-xl">Loading podcast details...</div>
        </div>
      </PublicLayout>
    );
  }

  if (!podcast) {
    return (
      <PublicLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-xl">Podcast not found</div>
        </div>
      </PublicLayout>
    );
  }

  // Ensure podcast.episodes exists before filtering
  const episodes = podcast.episodes || [];
  console.log('Episodes before filtering:', episodes);
  
  // Filter episodes to only show those with publish dates in the past
  // Add type assertion to ensure the episodes have the expected shape
  const publishedEpisodes = filterPublishedEpisodes<CompleteEpisode>(episodes);
  console.log('Published episodes:', publishedEpisodes);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto p-4">
        <div className="mb-8">
          <img 
            src={podcast.cover_image_url || '/placeholder.svg'} 
            alt={podcast.title}
            className="w-48 h-48 object-cover rounded-lg shadow-md"
          />
          <h1 className="text-3xl font-bold mt-4">{podcast.title}</h1>
          <p className="text-gray-600 mt-2">{podcast.description}</p>
        </div>

        {publishedEpisodes.length > 0 ? (
          <PublicEpisodeList episodes={publishedEpisodes} />
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No published episodes available yet.</p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default PublicPodcast;
