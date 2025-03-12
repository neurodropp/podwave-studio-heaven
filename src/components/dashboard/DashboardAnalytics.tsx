
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const DashboardAnalytics = () => {
  return (
    <Card className="backend-card mb-8" id="dashboard-analytics-card">
      <CardHeader className="pb-2" id="dashboard-analytics-header">
        <CardTitle className="text-lg font-medium">Analytics Overview</CardTitle>
      </CardHeader>
      <CardContent id="dashboard-analytics-content">
        <p className="text-muted-foreground">
          Analytics functionality has been disabled for this application.
        </p>
      </CardContent>
    </Card>
  );
};
