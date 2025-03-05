
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PodcastAnalyticsProps {
  podcast: {
    title: string;
  };
}

export const PodcastAnalytics = ({ podcast }: PodcastAnalyticsProps) => {
  return (
    <div className="mt-8 space-y-4">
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
