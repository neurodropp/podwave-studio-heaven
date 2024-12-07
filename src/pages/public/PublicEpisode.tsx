import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { UUID_REGEX } from "@/lib/utils";

const PublicEpisode = () => {
  const { id } = useParams();
  const isValidUUID = id && UUID_REGEX.test(id);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ['public-episode', id],
    queryFn: async () => {
      if (!isValidUUID) {
        throw new Error('Invalid episode ID format');
      }

      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            title,
            cover_image_url
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Episode not found');
      return data;
    },
    enabled: isValidUUID,
  });

  if (!isValidUUID) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto p-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Invalid Episode ID</h1>
            <p className="mt-2 text-gray-600">The episode ID format is invalid.</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto p-4">
          <div className="text-center">
            <p>Loading...</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !episode) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto p-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Episode Not Found</h1>
            <p className="mt-2 text-gray-600">
              {error instanceof Error ? error.message : 'The episode you're looking for doesn't exist.'}
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto p-4">
        <div className="mb-8">
          <img 
            src={episode.image_url || episode.podcasts?.cover_image_url || '/placeholder.svg'} 
            alt={episode.title}
            className="w-48 h-48 object-cover rounded-lg shadow-md"
          />
          <h1 className="text-3xl font-bold mt-4">{episode.title}</h1>
          <p className="text-gray-500 mt-1">From {episode.podcasts?.title}</p>
          <p className="text-gray-600 mt-4">{episode.description}</p>
        </div>

        <div className="mt-6">
          <AudioPlayer 
            audioUrl={episode.audio_url} 
            episodeId={episode.id}
          />
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicEpisode;