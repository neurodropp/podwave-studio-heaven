
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EpisodeAnalyticsSectionProps {
  episodeId: string;
}

export const EpisodeAnalyticsSection = ({ episodeId }: EpisodeAnalyticsSectionProps) => {
  return (
    <div className="mt-8">
      <Card>
        <CardHeader>
          <CardTitle>Analytics Disabled</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">
            Analytics functionality has been disabled for this application.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
