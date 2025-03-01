
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EpisodeEngagementScores } from "./EpisodeEngagementScores";
import { EpisodeAnomalyDetection } from "./EpisodeAnomalyDetection";
import { EpisodePredictions } from "./EpisodePredictions";
import { useState } from "react";
import { useEpisodePerformanceSummary } from "@/hooks/useAdvancedAnalytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";
import { formatPercentage } from "@/utils/analyticsUtils";
import { Loader2Icon } from "lucide-react";

interface EpisodeAdvancedAnalyticsProps {
  episodeId: string;
}

export const EpisodeAdvancedAnalytics = ({ episodeId }: EpisodeAdvancedAnalyticsProps) => {
  const [activeTab, setActiveTab] = useState<string>("engagement");
  const { data: summary, isLoading: isSummaryLoading } = useEpisodePerformanceSummary(episodeId);

  return (
    <div className="mt-6">
      {isSummaryLoading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2Icon className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="mb-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Performance Overview</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Engagement Score</div>
                <div className="text-2xl font-bold">{formatPercentage(summary?.avgEngagementScore || 0)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Total Plays</div>
                <div className="text-2xl font-bold">{(summary?.totalPlays || 0).toLocaleString()}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Avg. Completion</div>
                <div className="text-2xl font-bold">{formatPercentage(summary?.avgCompletion || 0)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Listening Time</div>
                <div className="text-2xl font-bold">{formatListeningTime(summary?.totalListeningTime || 0)}</div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Tabs defaultValue="engagement" onValueChange={setActiveTab} value={activeTab}>
        <TabsList>
          <TabsTrigger value="engagement">Engagement Scores</TabsTrigger>
          <TabsTrigger value="anomalies">Anomaly Detection</TabsTrigger>
          <TabsTrigger value="predictions">Performance Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="engagement">
          <EpisodeEngagementScores episodeId={episodeId} />
        </TabsContent>

        <TabsContent value="anomalies">
          <EpisodeAnomalyDetection episodeId={episodeId} />
        </TabsContent>

        <TabsContent value="predictions">
          <EpisodePredictions episodeId={episodeId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
