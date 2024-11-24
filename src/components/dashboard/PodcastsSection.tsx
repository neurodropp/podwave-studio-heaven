import { Input } from "@/components/ui/input";
import { useState } from "react";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { useNavigate } from "react-router-dom";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const [podcastSearch, setPodcastSearch] = useState("");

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
        podcasts={[]} // Replace with filtered podcasts
        onPodcastClick={(id) => navigate(`/podcast/${id}`)}
      />
    </section>
  );
};