import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";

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

interface PodcastGridProps {
  podcasts: Podcast[];
  onPodcastClick: (id: string) => void;
}

export const PodcastGrid = ({ podcasts, onPodcastClick }: PodcastGridProps) => {
  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {podcasts.map((podcast) => (
        <Card
          key={podcast.id}
          className="cursor-pointer overflow-hidden transition-all hover:shadow-lg"
          onClick={() => onPodcastClick(podcast.id)}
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
                <span className="font-semibold">{(podcast.totalListens || 0).toLocaleString()}</span>
                <span className="text-xs text-gray-500">Views</span>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold">{(podcast.totalDownloads || 0).toLocaleString()}</span>
                <span className="text-xs text-gray-500">Downloads</span>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold">{podcast.episodeCount}</span>
                <span className="text-xs text-gray-500">Episodes</span>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold">{formatListeningTime(podcast.totalListeningTime || 0)}</span>
                <span className="text-xs text-gray-500">Listening Time</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};