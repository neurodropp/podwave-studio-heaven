import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: podcast, isLoading, error } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      console.log('Fetching podcast details for ID:', id);
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*),
          publishers (name)
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching podcast:', error);
        toast({
          title: "Error",
          description: "Failed to load podcast details",
          variant: "destructive",
        });
        throw error;
      }

      console.log('Podcast data:', data);
      return data;
    },
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold text-red-600">Failed to load podcast</h3>
        <p className="text-gray-600 mt-2">Please try again later or contact support.</p>
      </div>
    );
  }

  if (!podcast) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold">Podcast not found</h3>
        <p className="text-gray-600 mt-2">The podcast you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/3">
          <img
            src={podcast.cover_image_url || '/placeholder.svg'}
            alt={podcast.title}
            className="w-full rounded-lg shadow-lg"
          />
        </div>

        <div className="md:w-2/3">
          <h1 className="text-3xl font-bold mb-4">{podcast.title}</h1>
          <p className="text-gray-600 mb-6">{podcast.description}</p>

          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-3">Episodes</h2>
              {podcast.episodes && podcast.episodes.length > 0 ? (
                <div className="space-y-4">
                  {podcast.episodes.map((episode: any) => (
                    <div
                      key={episode.id}
                      className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50"
                      onClick={() => navigate(`/dashboard/podcast/${podcast.id}/episode/${episode.id}`)}
                    >
                      <h3 className="font-medium">{episode.title}</h3>
                      <p className="text-sm text-gray-600">{episode.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No episodes yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PodcastDetails;