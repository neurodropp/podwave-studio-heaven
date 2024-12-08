import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { DashboardAnalytics } from "./DashboardAnalytics";
import { PodcastSearch } from "../podcast/PodcastSearch";
import { usePodcastsList } from "@/hooks/usePodcastsList";
import { slugify } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [podcastSearch, setPodcastSearch] = useState("");

  const { data: podcasts = [], isLoading } = usePodcastsList();

  const filteredPodcasts = podcasts.filter(podcast =>
    podcast.title.toLowerCase().includes(podcastSearch.toLowerCase()) ||
    podcast.description.toLowerCase().includes(podcastSearch.toLowerCase())
  );

  const handlePodcastClick = async (podcastId: string) => {
    try {
      const { data: podcast } = await supabase
        .from('podcasts')
        .select(`
          *,
          publishers (
            name
          )
        `)
        .eq('id', podcastId)
        .single();

      if (!podcast) {
        throw new Error('Podcast not found');
      }

      const publisherSlug = slugify(podcast.publishers.name);
      const podcastSlug = slugify(podcast.title);
      
      navigate(`/dashboard/podcast/${publisherSlug}/${podcastSlug}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load podcast details. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div>Loading podcasts...</div>;
  }

  return (
    <section>
      <DashboardAnalytics />
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold">Podcasts</h2>
          <PodcastSearch
            podcastSearch={podcastSearch}
            setPodcastSearch={setPodcastSearch}
          />
        </div>
      </div>
      <PodcastGrid 
        podcasts={filteredPodcasts}
        onPodcastClick={handlePodcastClick}
      />
    </section>
  );
};