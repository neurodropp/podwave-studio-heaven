import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { SortControls } from "@/components/podcast/SortControls";

interface Podcast {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  episodeCount: number;
  totalListens: number;
  totalDownloads: number;
  totalListeningTime: number;
}

const Index = () => {
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<'listens' | 'downloads' | 'episodes' | 'listeningTime'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [podcasts] = useState<Podcast[]>([
    {
      id: "1",
      title: "Tech Talk Weekly",
      description: "Latest in technology and development",
      coverImage: "/placeholder.svg",
      episodeCount: 12,
      totalListens: 1500,
      totalDownloads: 800,
      totalListeningTime: 3600,
    },
    {
      id: "2",
      title: "Creative Corner",
      description: "Exploring creativity and design",
      coverImage: "/placeholder.svg",
      episodeCount: 8,
      totalListens: 800,
      totalDownloads: 400,
      totalListeningTime: 2400,
    },
  ]);

  const handleSort = (field: 'listens' | 'downloads' | 'episodes' | 'listeningTime') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedPodcasts = [...podcasts].sort((a, b) => {
    let valueA: number;
    let valueB: number;

    switch (sortField) {
      case 'listens':
        valueA = a.totalListens;
        valueB = b.totalListens;
        break;
      case 'downloads':
        valueA = a.totalDownloads;
        valueB = b.totalDownloads;
        break;
      case 'episodes':
        valueA = a.episodeCount;
        valueB = b.episodeCount;
        break;
      case 'listeningTime':
        valueA = a.totalListeningTime;
        valueB = b.totalListeningTime;
        break;
      default:
        return 0;
    }

    return sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Podcasts</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track your podcast content
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => navigate("/new-episode")} className="bg-accent">
            <Plus className="mr-2 h-4 w-4" />
            New Episode
          </Button>
          <Button onClick={() => navigate("/new-podcast")}>
            <Plus className="mr-2 h-4 w-4" />
            New Podcast
          </Button>
        </div>
      </div>

      <SortControls onSort={handleSort} />
      <PodcastGrid podcasts={sortedPodcasts} onPodcastClick={(id) => navigate(`/podcast/${id}`)} />
    </div>
  );
};

export default Index;
