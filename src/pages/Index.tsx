import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface Podcast {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  episodeCount: number;
  totalListens: number;
  totalDownloads: number;
  totalListeningTime: number; // in minutes
}

type SortField = 'listens' | 'downloads' | 'episodes' | 'listeningTime';

const Index = () => {
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<SortField>('listens');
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

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const formatListeningTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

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
          <Button
            onClick={() => navigate("/new-episode")}
            className="bg-accent hover:bg-accent/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Episode
          </Button>
          <Button onClick={() => navigate("/new-podcast")}>
            <Plus className="mr-2 h-4 w-4" />
            New Podcast
          </Button>
        </div>
      </div>

      <div className="mb-6 flex gap-4">
        <Button
          variant="ghost"
          onClick={() => handleSort('listens')}
          className="flex items-center gap-2"
        >
          Views <ArrowUpDown className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          onClick={() => handleSort('downloads')}
          className="flex items-center gap-2"
        >
          Downloads <ArrowUpDown className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          onClick={() => handleSort('episodes')}
          className="flex items-center gap-2"
        >
          Episodes <ArrowUpDown className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          onClick={() => handleSort('listeningTime')}
          className="flex items-center gap-2"
        >
          Listening Time <ArrowUpDown className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sortedPodcasts.map((podcast) => (
          <Card
            key={podcast.id}
            className="hover-scale overflow-hidden transition-all hover:shadow-lg"
          >
            <CardHeader className="relative p-0">
              <img
                src={podcast.coverImage}
                alt={podcast.title}
                className="aspect-square w-full object-cover"
              />
            </CardHeader>
            <CardContent className="p-6">
              <CardTitle className="mb-2 text-xl">{podcast.title}</CardTitle>
              <p className="mb-4 text-sm text-gray-500">{podcast.description}</p>
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex flex-col">
                  <span className="font-semibold">{podcast.totalListens.toLocaleString()}</span>
                  <span className="text-xs text-gray-500">Views</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold">{podcast.totalDownloads.toLocaleString()}</span>
                  <span className="text-xs text-gray-500">Downloads</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold">{podcast.episodeCount}</span>
                  <span className="text-xs text-gray-500">Episodes</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold">{formatListeningTime(podcast.totalListeningTime)}</span>
                  <span className="text-xs text-gray-500">Listening Time</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {podcasts.length === 0 && (
        <Card className="mt-8 flex flex-col items-center p-12 text-center">
          <div className="mb-4 rounded-full bg-gray-100 p-3">
            <Plus className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="mb-2 text-xl font-semibold">No podcasts yet</h3>
          <p className="mb-4 text-sm text-gray-500">
            Create your first podcast to get started
          </p>
          <Button onClick={() => navigate("/new-podcast")}>
            Create New Podcast
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Index;