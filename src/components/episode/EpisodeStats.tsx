
import { Card, CardContent } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";
import { formatPercentage } from "@/utils/analyticsUtils";

interface EpisodeStatsProps {
  totalListens: number;
  totalDownloads: number;
  totalListeningTime: number;
  averageCompletion?: number;
  uniqueListeners?: number;
}

export const EpisodeStats = ({ 
  totalListens, 
  totalDownloads, 
  totalListeningTime,
  averageCompletion = 0,
  uniqueListeners = 0
}: EpisodeStatsProps) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{totalListens.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Total Plays</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{uniqueListeners.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Unique Listeners</div>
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
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{formatPercentage(averageCompletion)}</div>
          <div className="text-sm text-gray-500">Avg. Completion</div>
        </CardContent>
      </Card>
    </div>
  );
};
