
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EpisodeEngagementScores } from "./EpisodeEngagementScores";
import { EpisodeAnomalyDetection } from "./EpisodeAnomalyDetection";
import { EpisodePredictions } from "./EpisodePredictions";
import { useState } from "react";

interface EpisodeAdvancedAnalyticsProps {
  episodeId: string;
}

export const EpisodeAdvancedAnalytics = ({ episodeId }: EpisodeAdvancedAnalyticsProps) => {
  const [activeTab, setActiveTab] = useState<string>("engagement");

  return (
    <div className="mt-6">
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
