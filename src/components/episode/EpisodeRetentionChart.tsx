
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useEpisodeRetention } from "@/hooks/useEpisodeAnalytics";
import { formatSegmentTime } from "@/utils/analyticsUtils";

interface EpisodeRetentionChartProps {
  episodeId: string;
}

export function EpisodeRetentionChart({ episodeId }: EpisodeRetentionChartProps) {
  const { data = [], isLoading } = useEpisodeRetention(episodeId);

  if (isLoading) {
    return <div>Loading retention data...</div>;
  }

  const formattedData = data.map(segment => ({
    segment: formatSegmentTime(segment.segment_start),
    listeners: segment.listener_count,
    retention: Math.round(segment.retention_rate)
  }));

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Audience Retention</CardTitle>
        <p className="text-sm text-gray-500">
          Shows how many listeners reached each segment of your episode
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formattedData}>
              <XAxis 
                dataKey="segment" 
                label={{ 
                  value: 'Episode Timeline', 
                  position: 'insideBottomRight', 
                  offset: -10 
                }} 
              />
              <YAxis 
                label={{ 
                  value: 'Listeners', 
                  angle: -90, 
                  position: 'insideLeft' 
                }} 
              />
              <Tooltip 
                formatter={(value) => [`${value} listeners`, 'Audience']}
                labelFormatter={(label) => `Segment: ${label}`}
              />
              <Bar 
                dataKey="listeners" 
                fill="#8884d8" 
                name="Listeners" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
