import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface Podcast {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  episodeCount: number;
  totalListens: number;
}

const Index = () => {
  const navigate = useNavigate();
  const [podcasts] = useState<Podcast[]>([
    {
      id: "1",
      title: "Tech Talk Weekly",
      description: "Latest in technology and development",
      coverImage: "/placeholder.svg",
      episodeCount: 12,
      totalListens: 1500,
    },
    {
      id: "2",
      title: "Creative Corner",
      description: "Exploring creativity and design",
      coverImage: "/placeholder.svg",
      episodeCount: 8,
      totalListens: 800,
    },
  ]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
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

      {/* Podcast Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {podcasts.map((podcast) => (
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
              <div className="flex justify-between text-sm text-gray-600">
                <span>{podcast.episodeCount} episodes</span>
                <span>{podcast.totalListens} total listens</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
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