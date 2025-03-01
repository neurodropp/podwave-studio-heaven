
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { useNavigate } from "react-router-dom";
import { Headphones, TrendingUp } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();

  const { data: trendingPodcasts = [], isLoading: isLoadingPodcasts } = useQuery({
    queryKey: ['trending-podcasts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          id,
          title,
          description,
          cover_image_url,
          episodes (count),
          view_count,
          trending_score
        `)
        .order('trending_score', { ascending: false })
        .limit(8);

      if (error) throw error;

      return data.map(podcast => ({
        id: podcast.id,
        title: podcast.title,
        description: podcast.description,
        coverImage: podcast.cover_image_url || '/placeholder.svg',
        episodeCount: podcast.episodes?.[0]?.count || 0,
        totalListens: podcast.view_count || 0,
        totalDownloads: 0,
        totalListeningTime: 0
      }));
    }
  });

  const { data: trendingEpisodes = [], isLoading: isLoadingEpisodes } = useQuery({
    queryKey: ['trending-episodes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select(`
          id,
          title,
          description,
          image_url,
          podcast_id,
          view_count,
          trending_score,
          podcasts (
            title,
            cover_image_url
          )
        `)
        .order('trending_score', { ascending: false })
        .limit(8);

      if (error) throw error;

      return data.map(episode => {
        // Create a safe object to avoid null/undefined issues
        const podcastData = episode.podcasts || {};
        
        // Type assertion to ensure TypeScript recognizes the fields
        const typedPodcastData = podcastData as { 
          title?: string; 
          cover_image_url?: string; 
        };
        
        return {
          id: episode.id,
          title: episode.title,
          description: episode.description,
          // Use nullish coalescing to safely access properties
          coverImage: episode.image_url || 
                     typedPodcastData.cover_image_url || 
                     '/placeholder.svg',
          podcastTitle: typedPodcastData.title || '',
          views: episode.view_count || 0
        };
      });
    }
  });

  if (isLoadingPodcasts || isLoadingEpisodes) {
    return (
      <PublicLayout>
        <div>Loading...</div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="space-y-12">
        {/* Hero Section */}
        <section className="text-center py-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-3xl text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Discover Amazing Podcasts
          </h1>
          <p className="text-xl md:text-2xl opacity-90 max-w-2xl mx-auto">
            Listen to the best podcasts from creators around the world
          </p>
        </section>

        {/* Trending Podcasts */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="h-6 w-6 text-purple-500" />
            <h2 className="text-2xl font-bold">Trending Podcasts</h2>
          </div>
          <PodcastGrid
            podcasts={trendingPodcasts}
            onPodcastClick={(id) => navigate(`/p/podcast/${id}`)}
          />
        </section>

        {/* Trending Episodes */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Headphones className="h-6 w-6 text-purple-500" />
            <h2 className="text-2xl font-bold">Popular Episodes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingEpisodes.map((episode) => (
              <div
                key={episode.id}
                className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/p/episode/${episode.id}`)}
              >
                <img
                  src={episode.coverImage}
                  alt={episode.title}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                    {episode.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">
                    {episode.podcastTitle}
                  </p>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {episode.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

export default Home;
