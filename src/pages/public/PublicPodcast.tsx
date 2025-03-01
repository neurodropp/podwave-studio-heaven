
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { filterPublishedEpisodes } from "@/utils/dateFilters";

// Define a more complete episode type that includes all required properties
interface CompleteEpisode {
  id: string;
  title: string;
  description: string;
  audio_url: string;
  publish_date: string;
  // Add other properties as needed
}

const PublicPodcast = () => {
  const { id } = useParams();

  const { data: podcast, isLoading } = useQuery({
    queryKey: ['public-podcast', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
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

  // Filter episodes to only show those with publish dates in the past
  // Add type assertion to ensure the episodes have the expected shape
  const publishedEpisodes = filterPublishedEpisodes<CompleteEpisode>(podcast.episodes);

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

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Episodes</h2>
          {publishedEpisodes.map((episode) => (
            <div key={episode.id} className="border rounded-lg p-4">
              <h3 className="text-xl font-medium mb-2">{episode.title}</h3>
              <p className="text-gray-600 mb-4">{episode.description}</p>
              <AudioPlayer 
                audioUrl={episode.audio_url} 
                episodeId={episode.id}
              />
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicPodcast;
