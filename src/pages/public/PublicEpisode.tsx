import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudioPlayer } from "@/components/player/AudioPlayer";

const PublicEpisode = () => {
  const { id } = useParams();

  const { data: episode, isLoading } = useQuery({
    queryKey: ['public-episode', id],
    queryFn: async () => {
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

  if (!episode) {
    return (
      <PublicLayout>
        <div>Episode not found</div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto">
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