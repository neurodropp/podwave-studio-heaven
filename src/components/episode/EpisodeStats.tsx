
import { Card, CardContent } from "@/components/ui/card";

interface EpisodeStatsProps {
  duration: number;
  publishDate: string;
  type: string;
  season?: number;
  episodeNumber?: number;
}

export const EpisodeStats = ({ 
  duration, 
  publishDate, 
  type,
  season, 
  episodeNumber
}: EpisodeStatsProps) => {
  // Format duration from seconds to minutes
  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Format publish date
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{formatDuration(duration)}</div>
          <div className="text-sm text-gray-500">Duration</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{formatDate(publishDate)}</div>
          <div className="text-sm text-gray-500">Published</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{type}</div>
          <div className="text-sm text-gray-500">Type</div>
        </CardContent>
      </Card>
      {season && (
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{season}</div>
            <div className="text-sm text-gray-500">Season</div>
          </CardContent>
        </Card>
      )}
      {episodeNumber && (
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{episodeNumber}</div>
            <div className="text-sm text-gray-500">Episode</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
