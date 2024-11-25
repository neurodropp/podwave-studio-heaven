import { Card, CardContent } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";

interface EpisodeStatsProps {
  totalListens: number;
  totalDownloads: number;
  totalListeningTime: number;
}

export const EpisodeStats = ({ totalListens, totalDownloads, totalListeningTime }: EpisodeStatsProps) => {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{totalListens.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Views</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{totalDownloads.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Downloads</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{formatListeningTime(totalListeningTime)}</div>
          <div className="text-sm text-gray-500">Total Listening Time</div>
        </CardContent>
      </Card>
    </div>
  );
};