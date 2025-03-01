
import { Card, CardContent } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";

interface PodcastStatsProps {
  podcast: {
    totalListens: number;
    totalDownloads: number;
    totalListeningTime: number;
  };
}

export const PodcastStats = ({ podcast }: PodcastStatsProps) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{(podcast.totalListens || 0).toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Views</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{(podcast.totalDownloads || 0).toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Downloads</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{formatListeningTime(podcast.totalListeningTime || 0)}</div>
          <div className="text-sm text-gray-500">Total Listening Time</div>
        </CardContent>
      </Card>
    </div>
  );
};
