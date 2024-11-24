import { Card, CardContent } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { EpisodeAnalyticsDatePicker } from "../episode/EpisodeAnalyticsDatePicker";
import { DateRange } from "react-day-picker";
import { useState } from "react";
import { Button } from "../ui/button";

interface PublisherAnalyticsChartProps {
  data: {
    views: Array<{ date: string; value: number }>;
    downloads: Array<{ date: string; value: number }>;
    listeningTime: Array<{ date: string; value: number }>;
  };
}

export function PublisherAnalyticsChart({ data }: PublisherAnalyticsChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  return (
    <Card className="mb-8">
      <CardContent className="pt-6">
        <div className="mb-6 flex justify-between items-center">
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
          <EpisodeAnalyticsDatePicker
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data[selectedMetric]}>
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