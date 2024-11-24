import { Input } from "@/components/ui/input";
import { useState } from "react";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const [podcastSearch, setPodcastSearch] = useState("");

  const { data: podcasts = [], isLoading } = useQuery({
    queryKey: ['podcasts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (count),
          episodes (
            duration,
            type
          )
        `);
      
      if (error) throw error;

      return data?.map(podcast => ({
        ...podcast,
        episodeCount: podcast.episodes.length,
        totalListens: 0, // These would come from analytics table
        totalDownloads: 0, // These would come from analytics table
        totalListeningTime: podcast.episodes.reduce((acc: number, episode: any) => 
          acc + (episode.duration || 0), 0)
      })) || [];
    }
  });

  const filteredPodcasts = podcasts.filter(podcast =>
    podcast.title.toLowerCase().includes(podcastSearch.toLowerCase()) ||
    podcast.description.toLowerCase().includes(podcastSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading podcasts...</div>;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Podcasts</h2>
      </div>
      <div className="mb-4">
        <Input
          placeholder="Search podcasts..."
          value={podcastSearch}
          onChange={(e) => setPodcastSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>
      <PodcastGrid 
        podcasts={filteredPodcasts}
        onPodcastClick={(id) => navigate(`/podcast/${id}`)}
      />
    </section>
  );
};