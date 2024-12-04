import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { EpisodeAnalyticsDatePicker } from "../episode/EpisodeAnalyticsDatePicker";
import { DashboardAnalyticsChart } from "./DashboardAnalyticsChart";
import { getFilteredDataByDateRange, TimeRange } from "@/utils/dateFilters";
import { useDashboardAnalytics } from "@/hooks/useDashboardAnalytics";

export const DashboardAnalytics = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: analytics = [], isLoading } = useDashboardAnalytics();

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