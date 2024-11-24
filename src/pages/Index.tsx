import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublishersSection } from "@/components/dashboard/PublishersSection";
import { PodcastsSection } from "@/components/dashboard/PodcastsSection";
import { EpisodesSection } from "@/components/dashboard/EpisodesSection";

interface Publisher {
  id: string;
  name: string;
  description: string;
  website: string;
}

const Index = () => {
  const navigate = useNavigate();
  
  // Temporary mock data - replace with actual data fetching
  const [publishers] = useState<Publisher[]>([
    {
      id: "1",
      name: "Tech Publisher",
      description: "Technology focused content",
      website: "https://tech-publisher.com",
    },
    {
      id: "2",
      name: "Creative Media",
      description: "Creative content and stories",
      website: "https://creative-media.com",
    },
  ]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your content
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => navigate("/new-episode")} className="bg-green-500 hover:bg-green-600">
            <Plus className="mr-2 h-4 w-4" />
            New Episode
          </Button>
          <Button onClick={() => navigate("/new-podcast")} className="bg-blue-500 hover:bg-blue-600">
            <Plus className="mr-2 h-4 w-4" />
            New Podcast
          </Button>
          <Button onClick={() => navigate("/publisher/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New Publisher
          </Button>
        </div>
      </div>

      <div className="space-y-12">
        <PublishersSection publishers={publishers} />
        <PodcastsSection />
        <EpisodesSection />
      </div>
    </div>
  );
};

export default Index;