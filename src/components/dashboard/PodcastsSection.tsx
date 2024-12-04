import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { DashboardAnalytics } from "./DashboardAnalytics";
import { PodcastSearch } from "../podcast/PodcastSearch";
import { usePodcastsList } from "@/hooks/usePodcastsList";
import { UUID_REGEX } from "@/lib/utils";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [podcastSearch, setPodcastSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const { data: podcasts = [], isLoading } = usePodcastsList();

  const filteredPodcasts = podcasts.filter(podcast =>
    podcast.title.toLowerCase().includes(podcastSearch.toLowerCase()) ||
    podcast.description.toLowerCase().includes(podcastSearch.toLowerCase())
  );

  const handlePodcastClick = (podcastId: string) => {
    if (!UUID_REGEX.test(podcastId)) {
      toast({
        title: "Error",
        description: "Invalid podcast ID format. Please try again or contact support.",
        variant: "destructive",
      });
      return;
    }
    navigate(`/podcast/${podcastId}`);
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
            showSearch={showSearch}
            setShowSearch={setShowSearch}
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