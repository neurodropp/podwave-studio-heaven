
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { useEpisodeEngagement } from "@/hooks/useAdvancedAnalytics";
import { formatPercentage } from "@/utils/analyticsUtils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

interface EpisodeEngagementScoresProps {
  episodeId: string;
}

export function EpisodeEngagementScores({ episodeId }: EpisodeEngagementScoresProps) {
  const { data: engagementData = [], isLoading, isError } = useEpisodeEngagement(episodeId);

  if (isLoading) {
    return <div>Loading engagement data...</div>;
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load engagement data. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (engagementData.length === 0) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Engagement Scores</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>No engagement data</AlertTitle>
            <AlertDescription>
              Not enough data to calculate engagement scores yet. Engagement scores will appear here as your podcast gets more interactions.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Sort data by date for the chart
  const sortedData = [...engagementData].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate average engagement score
  const avgEngagement = sortedData.reduce((sum, item) => sum + item.score, 0) / sortedData.length;

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Engagement Scores</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{formatPercentage(avgEngagement)}</div>
              <div className="text-sm text-gray-500">Average Engagement</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{formatPercentage(sortedData[sortedData.length - 1]?.score || 0)}</div>
              <div className="text-sm text-gray-500">Latest Score</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">
                {formatPercentage(Math.max(...sortedData.map(item => item.score)))}
              </div>
              <div className="text-sm text-gray-500">Highest Score</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{sortedData.length}</div>
              <div className="text-sm text-gray-500">Data Points</div>
            </CardContent>
          </Card>
        </div>

        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sortedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis 
                domain={[0, 100]} 
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value: number) => [`${value.toFixed(2)}%`, 'Engagement Score']}
                labelFormatter={(label) => new Date(label).toLocaleDateString()}
              />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#8884d8" 
                name="Engagement Score" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
