import { EpisodeAnalyticsChart } from "./EpisodeAnalyticsChart";
import { EpisodeStats } from "./EpisodeStats";
import { useEpisodeAnalytics } from "@/hooks/useEpisodeAnalytics";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { TimeRange } from "@/utils/dateFilters";
import { getFilteredDataByDateRange } from "@/utils/dateFilters";

interface EpisodeAnalyticsSectionProps {
  episodeId: string;
}

export const EpisodeAnalyticsSection = ({ episodeId }: EpisodeAnalyticsSectionProps) => {
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: analytics = [], isLoading } = useEpisodeAnalytics(episodeId);

  if (isLoading) {
    return <div>Loading analytics...</div>;
  }

  const filteredData = getFilteredDataByDateRange(analytics, timeRange, dateRange);

  // Calculate totals
  const totals = analytics.reduce((acc, curr) => ({
    totalListens: acc.totalListens + (curr.views || 0),
    totalDownloads: acc.totalDownloads + (curr.downloads || 0),
    totalListeningTime: acc.totalListeningTime + (curr.listeningTime || 0),
  }), {
    totalListens: 0,
    totalDownloads: 0,
    totalListeningTime: 0,
  });

  const chartData = filteredData.map(item => ({
    date: item.date,
    value: item[selectedMetric]
  }));

  return (
    <div>
      <EpisodeStats {...totals} />
      <EpisodeAnalyticsChart
        selectedMetric={selectedMetric}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        dateRange={dateRange}
        setDateRange={setDateRange}
        data={chartData}
      />
    </div>
  );
};