
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PublicEpisodeList } from "@/components/episode/PublicEpisodeList";
import { filterPublishedEpisodes } from "@/utils/dateFilters";
import { UUID_REGEX } from "@/lib/utils";

type PodcastParams = {
  publisherSlug?: string;
  podcastSlug?: string;
  id?: string;
}

// Define a more complete episode type that includes all required properties
interface CompleteEpisode {
  id: string;
  title: string;
  description: string;
  audio_url: string;
  publish_date: string;
  duration: number;
  slug: string;
  // Add other properties as needed
}

const PublicPodcast = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug, id } = params as PodcastParams;
  const navigate = useNavigate();
  const isLegacyRoute = !!id;
  const isValidUUID = id && UUID_REGEX.test(id);

  const { data: podcast, isLoading } = useQuery({
    queryKey: ['public-podcast', podcastSlug || id],
    queryFn: async () => {
      if (isLegacyRoute && !isValidUUID) {
        throw new Error('Invalid podcast ID format');
      }

      console.log('Fetching public podcast data for:', podcastSlug || id);

      let query;
      
      if (isLegacyRoute) {
        // Legacy route using ID
        query = supabase
          .from('podcasts')
          .select('*, publisher:publishers(id, name, slug), episodes(*)')
          .eq('id', id);
      } else {
        // New route using slug
        query = supabase
          .from('podcasts')
          .select('*, publisher:publishers(id, name, slug), episodes(*)')
          .eq('slug', podcastSlug);
          
        // Add publisher slug check when available
        if (publisherSlug) {
          query = query.eq('publishers.slug', publisherSlug);
        }
      }

      const { data, error } = await query.single();
      
      if (error) {
        console.error('Error fetching podcast:', error);
        throw error;
      }
      
      if (!data) {
        console.error('No podcast found');
        throw new Error('Podcast not found');
      }
      
      // Redirect to slug URL if accessed via ID
      if (isLegacyRoute && data.slug && data.publisher?.slug) {
        navigate(`/${data.publisher.slug}/${data.slug}`, { replace: true });
      }
      
      console.log('Fetched public podcast data:', data);
      
      return {
        ...data,
        episodes: data.episodes || []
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
  const publishedEpisodes = filterPublishedEpisodes<CompleteEpisode>(episodes);
  console.log('Published episodes after filtering:', publishedEpisodes);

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
          <PublicEpisodeList 
            episodes={publishedEpisodes} 
            publisherSlug={podcast.publisher?.slug} 
            podcastSlug={podcast.slug}
          />
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No published episodes available yet.</p>
            <p className="text-sm text-gray-400 mt-2">
              (Found {episodes.length} episode(s), but none are published yet or have passed their publish date)
            </p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default PublicPodcast;
