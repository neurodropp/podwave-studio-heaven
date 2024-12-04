import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { EpisodeAnalyticsDatePicker } from "../episode/EpisodeAnalyticsDatePicker";
import { DashboardAnalyticsChart } from "./DashboardAnalyticsChart";
import { getFilteredDataByDateRange, TimeRange } from "@/utils/dateFilters";

export const DashboardAnalytics = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: analytics = [], isLoading } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data: episodes } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            publisher_id,
            publishers (
              user_id
            )
          )
        `)
        .eq('podcasts.publishers.user_id', session.user.id);

      if (!episodes?.length) return [];

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      }).reverse();

      return last7Days.map(date => ({
        date,
        views: Math.floor(Math.random() * 100),
        downloads: Math.floor(Math.random() * 50),
        listeningTime: Math.floor(Math.random() * 3600),
      }));
    }
  });

  if (isLoading) {
    return <div>Loading analytics...</div>;
  }

  const filteredData = getFilteredDataByDateRange(analytics, timeRange, dateRange);

  return (
    <Card className="p-6 mb-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Analytics Overview</h3>
        <EpisodeAnalyticsDatePicker
          timeRange={timeRange}
          setTimeRange={setTimeRange}
          dateRange={dateRange}
          setDateRange={setDateRange}
        />
      </div>
      <DashboardAnalyticsChart data={filteredData} />
    </Card>
  );
};