
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";
import { useEpisodeCompletionStats } from "@/hooks/useEpisodeAnalytics";
import { formatPercentage } from "@/utils/analyticsUtils";

interface EpisodeCompletionStatsProps {
  episodeId: string;
}

export function EpisodeCompletionStats({ episodeId }: EpisodeCompletionStatsProps) {
  const { data, isLoading } = useEpisodeCompletionStats(episodeId);

  if (isLoading) {
    return <div>Loading completion data...</div>;
  }

  if (!data) {
    return <div>No completion data available</div>;
  }

  const { averageCompletion, completionDistribution, uniqueListeners, totalSessions } = data;

  const completionData = [
    { name: "0-25%", value: completionDistribution["0-25%"] },
    { name: "25-50%", value: completionDistribution["25-50%"] },
    { name: "50-75%", value: completionDistribution["50-75%"] },
    { name: "75-100%", value: completionDistribution["75-100%"] },
  ];

  const COLORS = ["#FF8042", "#FFBB28", "#00C49F", "#0088FE"];

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Episode Completion</CardTitle>
        <p className="text-sm text-gray-500">
          Shows how many listeners completed your episode
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-1">
            <div className="flex flex-col items-center justify-center h-full">
              <h3 className="text-xl font-medium">Average Completion</h3>
              <div className="text-5xl font-bold mt-4">
                {formatPercentage(averageCompletion)}
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Based on {totalSessions} total play sessions
              </div>
              <div className="text-sm text-gray-500 mt-1">
                {uniqueListeners} unique listeners
              </div>
            </div>
          </div>
          <div className="md:col-span-1 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={completionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => 
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {completionData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value} sessions`, "Count"]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
