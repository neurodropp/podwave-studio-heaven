import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatListeningTime } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { EpisodeAnalyticsDatePicker } from "../episode/EpisodeAnalyticsDatePicker";
import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";

export const DashboardAnalytics = () => {
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: analytics = [], isLoading } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      // Get all episodes from user's podcasts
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

      // Process episodes data to create analytics
      const totalListens = episodes.length * 10; // Placeholder for demo
      const totalDownloads = episodes.length * 5; // Placeholder for demo
      const totalListeningTime = episodes.reduce((acc, episode) => acc + (episode.duration || 0), 0);

      // Create sample data for the chart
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

  const getFilteredData = () => {
    if (!analytics.length) return [];
    
    const today = startOfDay(new Date());
    const yesterday = subDays(today, 1);
    
    if (timeRange === 'custom' && dateRange?.from && dateRange?.to) {
      return analytics.filter(item => {
        const itemDate = new Date(item.date);
        return isWithinInterval(itemDate, { start: dateRange.from!, end: dateRange.to! });
      });
    }

    let startDate;
    switch (timeRange) {
      case 'week':
        startDate = subDays(yesterday, 6);
        break;
      case '30days':
        startDate = subDays(today, 30);
        break;
      case '3months':
        startDate = subMonths(today, 3);
        break;
      default:
        return analytics;
    }

    return analytics.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= yesterday;
    });
  };

  if (isLoading) {
    return <div>Loading analytics...</div>;
  }

  const filteredData = getFilteredData();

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
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              formatter={(value: number, name: string) => {
                if (name === 'listeningTime') {
                  return [formatListeningTime(value), 'Listening Time'];
                }
                return [value, name.charAt(0).toUpperCase() + name.slice(1)];
              }}
            />
            <Legend />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="views" 
              stroke="#8884d8" 
              name="Views"
            />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="downloads" 
              stroke="#82ca9d"
              name="Downloads" 
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="listeningTime" 
              stroke="#ffc658"
              name="Listening Time" 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};