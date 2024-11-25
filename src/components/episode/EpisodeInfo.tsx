import { Card, CardContent } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";

interface EpisodeInfoProps {
  episode: {
    coverImage: string;
    author: string;
    type: string;
    season: number;
    episodeNumber: number;
    duration: number;
    publishDate: string;
    description: string;
    totalListens: number;
    totalDownloads: number;
    totalListeningTime: number;
  };
}

export const EpisodeInfo = ({ episode }: EpisodeInfoProps) => {
  return (
    <div className="grid gap-8 md:grid-cols-[300px_1fr]">
      <div className="space-y-4">
        <img
          src={episode.coverImage}
          alt="Episode cover"
          className="aspect-square w-full rounded-lg object-cover shadow-lg"
        />
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <span>Author: {episode.author}</span>
            <span>Type: {episode.type}</span>
            <span>Season {episode.season}</span>
            <span>Episode {episode.episodeNumber}</span>
            <span>Duration: {formatListeningTime(episode.duration)}</span>
            <span>Published: {new Date(episode.publishDate).toLocaleDateString()}</span>
          </div>
        </div>

        <p className="text-gray-700">{episode.description}</p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{episode.totalListens.toLocaleString()}</div>
              <div className="text-sm text-gray-500">Total Views</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{episode.totalDownloads.toLocaleString()}</div>
              <div className="text-sm text-gray-500">Total Downloads</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{formatListeningTime(episode.totalListeningTime)}</div>
              <div className="text-sm text-gray-500">Total Listening Time</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};