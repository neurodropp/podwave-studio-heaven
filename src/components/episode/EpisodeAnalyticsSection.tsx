
import { EpisodeAnalyticsChart } from "./EpisodeAnalyticsChart";
import { EpisodeStats } from "./EpisodeStats";
import { EpisodeRetentionChart } from "./EpisodeRetentionChart";
import { EpisodeCompletionStats } from "./EpisodeCompletionStats";
import { EpisodeAdvancedAnalytics } from "./EpisodeAdvancedAnalytics";
import { useEpisodeAnalytics, useEpisodeCompletionStats, AnalyticsDataPoint } from "@/hooks/useEpisodeAnalytics";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { TimeRange } from "@/utils/dateFilters";
import { getFilteredDataByDateRange } from "@/utils/dateFilters";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EpisodeAnalyticsSectionProps {
  episodeId: string;
}

export const EpisodeAnalyticsSection = ({ episodeId }: EpisodeAnalyticsSectionProps) => {
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<string>("overview");

  const { data: analytics = [], isLoading } = useEpisodeAnalytics(episodeId);
  const { data: completionData } = useEpisodeCompletionStats(episodeId);

  if (isLoading) {
    return <div>Loading analytics...</div>;
  }

  // Type assertion with the correct interface
  const filteredData = getFilteredDataByDateRange(analytics as AnalyticsDataPoint[], timeRange, dateRange);

  // Calculate totals with proper typing
  const totals = (analytics as AnalyticsDataPoint[]).reduce((acc, curr) => ({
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
    value: item[selectedMetric] || 0
  }));

  return (
    <div className="mt-8">
      <EpisodeStats 
        totalListens={totals.totalListens}
        totalDownloads={totals.totalDownloads}
        totalListeningTime={totals.totalListeningTime}
        averageCompletion={completionData?.averageCompletion || 0}
        uniqueListeners={completionData?.uniqueListeners || 0}
      />
      
      <div className="mt-6">
        <Tabs defaultValue="overview" onValueChange={setActiveTab} value={activeTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="audience">Audience Retention</TabsTrigger>
            <TabsTrigger value="completion">Completion Metrics</TabsTrigger>
            <TabsTrigger value="advanced">Advanced Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <EpisodeAnalyticsChart
              selectedMetric={selectedMetric}
              timeRange={timeRange}
              setTimeRange={setTimeRange}
              dateRange={dateRange}
              setDateRange={setDateRange}
              data={chartData}
            />
          </TabsContent>

          <TabsContent value="audience">
            <EpisodeRetentionChart episodeId={episodeId} />
          </TabsContent>

          <TabsContent value="completion">
            <EpisodeCompletionStats episodeId={episodeId} />
          </TabsContent>
          
          <TabsContent value="advanced">
            <EpisodeAdvancedAnalytics episodeId={episodeId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
