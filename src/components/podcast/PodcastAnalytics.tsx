
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { TimeRange, getFilteredDataByDateRange } from "@/utils/dateFilters";

interface PodcastAnalyticsProps {
  podcast: {
    analytics?: {
      views: Array<{ date: string; value: number }>;
      downloads: Array<{ date: string; value: number }>;
      listeningTime: Array<{ date: string; value: number }>;
    };
  };
}

export const PodcastAnalytics = ({ podcast }: PodcastAnalyticsProps) => {
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Default empty analytics if none exist
  const defaultAnalytics = {
    views: [],
    downloads: [],
    listeningTime: []
  };

  const analytics = podcast.analytics || defaultAnalytics;
  
  // Apply date range filtering
  const filteredData = getFilteredDataByDateRange(
    analytics[selectedMetric],
    timeRange,
    dateRange,
    'date'
  );

  return (
    <div className="mt-8 space-y-4">
      <div className="flex gap-4">
        <Button
          variant={selectedMetric === 'views' ? 'default' : 'outline'}
          onClick={() => setSelectedMetric('views')}
        >
          Views
        </Button>
        <Button
          variant={selectedMetric === 'downloads' ? 'default' : 'outline'}
          onClick={() => setSelectedMetric('downloads')}
        >
          Downloads
        </Button>
        <Button
          variant={selectedMetric === 'listeningTime' ? 'default' : 'outline'}
          onClick={() => setSelectedMetric('listeningTime')}
        >
          Listening Time
        </Button>
      </div>

      <EpisodeAnalyticsChart
        selectedMetric={selectedMetric}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        dateRange={dateRange}
        setDateRange={setDateRange}
        data={filteredData}
      />
    </div>
  );
};
