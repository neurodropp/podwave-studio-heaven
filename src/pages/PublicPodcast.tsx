import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";

const PublicPodcast = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: podcast, isLoading } = useQuery({
    queryKey: ["public-podcast", id],
    queryFn: async () => {
      // Mock data - replace with actual API call
      return {
        id,
        title: "Tech Talk Weekly",
        description: "Latest in technology and development",
        coverImage: "/placeholder.svg",
        author: "John Doe",
        episodes: [
          {
            id: "1",
            title: "Understanding React Hooks",
            episodeNumber: 1,
            duration: 1800,
            listens: 150,
            downloads: 80,
            listeningTime: 1200,
            publishDate: "2024-01-15",
          },
          {
            id: "2",
            title: "Advanced TypeScript Tips",
            episodeNumber: 2,
            duration: 2400,
            listens: 300,
            downloads: 160,
            listeningTime: 1800,
            publishDate: "2024-02-01",
          },
        ],
      };
    },
  });

  const handleSort = (field: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!podcast) {
    return <div className="p-8">Podcast not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 grid gap-8 md:grid-cols-[300px_1fr]">
        <div>
          <img
            src={podcast.coverImage}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{podcast.title}</h1>
          <p className="mt-2 text-gray-600">By {podcast.author}</p>
          <p className="mt-4 text-gray-700">{podcast.description}</p>
        </div>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Episodes</CardTitle>
        </CardHeader>
        <CardContent>
          <EpisodeList
            episodes={podcast.episodes}
            podcastId={id || ''}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default PublicPodcast;