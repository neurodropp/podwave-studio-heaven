
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const DashboardAnalytics = () => {
  return (
    <Card className="backend-card mb-8">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Analytics Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Analytics functionality has been disabled for this application.
        </p>
      </CardContent>
    </Card>
  );
};
