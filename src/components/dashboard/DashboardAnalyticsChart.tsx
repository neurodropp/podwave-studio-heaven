
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardAnalyticsChartProps {
  data: any[];
}

export const DashboardAnalyticsChart = ({ data }: DashboardAnalyticsChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analytics Disabled</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-500">
          Analytics charting functionality has been disabled for this application.
        </p>
      </CardContent>
    </Card>
  );
};
