import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { EpisodeAnalyticsDatePicker } from "./EpisodeAnalyticsDatePicker";

interface EpisodeAnalyticsChartProps {
  selectedMetric: 'views' | 'downloads' | 'listeningTime';
  timeRange: 'week' | '30days' | '3months' | 'all' | 'custom';
  setTimeRange: (range: 'week' | '30days' | '3months' | 'all' | 'custom') => void;
  dateRange: { from: Date | undefined; to: Date | undefined };
  setDateRange: (range: { from: Date | undefined; to: Date | undefined }) => void;
  data: Array<{ date: string; value: number }>;
}

export function EpisodeAnalyticsChart({ 
  selectedMetric,
  timeRange,
  setTimeRange,
  dateRange,
  setDateRange,
  data
}: EpisodeAnalyticsChartProps) {
  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Analytics Overview - {selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)}</CardTitle>
          <EpisodeAnalyticsDatePicker
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#8884d8" 
                name={selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}