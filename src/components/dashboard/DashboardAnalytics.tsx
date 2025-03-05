
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const DashboardAnalytics = () => {
  return (
    <Card className="p-6 mb-8">
      <CardHeader>
        <CardTitle>Analytics Disabled</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-500">
          Analytics functionality has been disabled for this application.
        </p>
      </CardContent>
    </Card>
  );
};
