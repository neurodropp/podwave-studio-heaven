
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { DashboardAnalytics } from "./DashboardAnalytics";
import { PodcastSearch } from "../podcast/PodcastSearch";
import { usePodcastsList } from "@/hooks/usePodcastsList";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [podcastSearch, setPodcastSearch] = useState("");

  const { data: podcasts = [], isLoading } = usePodcastsList();

  const filteredPodcasts = podcasts.filter(podcast =>
    podcast.title.toLowerCase().includes(podcastSearch.toLowerCase()) ||
    podcast.description.toLowerCase().includes(podcastSearch.toLowerCase())
  );

  const handlePodcastClick = (podcast: any) => {
    // Use slug-based URL if publisher slug and podcast slug are available
    if (podcast.publisherSlug && podcast.slug) {
      navigate(`/dashboard/${podcast.publisherSlug}/${podcast.slug}`);
    } else {
      // Fallback to legacy URL system
      navigate(`/podcast/${podcast.id}`);
    }
  };

  if (isLoading) {
    return <div id="podcasts-loading">Loading podcasts...</div>;
  }

  return (
    <section id="podcasts-section">
      <DashboardAnalytics />
      <div className="flex justify-between items-center mb-4" id="podcasts-header">
        <div className="flex items-center gap-4" id="podcasts-search-container">
          <h2 className="text-2xl font-semibold" id="podcasts-title">Podcasts</h2>
          <PodcastSearch
            podcastSearch={podcastSearch}
            setPodcastSearch={setPodcastSearch}
          />
        </div>
      </div>
      <PodcastGrid 
        podcasts={filteredPodcasts}
        onPodcastClick={(id) => {
          const podcast = podcasts.find(p => p.id === id);
          if (podcast) {
            handlePodcastClick(podcast);
          }
        }}
      />
    </section>
  );
};
