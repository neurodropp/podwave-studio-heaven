
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const dummyData = [
  { name: 'Jan', listens: 400, downloads: 240 },
  { name: 'Feb', listens: 300, downloads: 138 },
  { name: 'Mar', listens: 200, downloads: 980 },
  { name: 'Apr', listens: 278, downloads: 390 },
  { name: 'May', listens: 189, downloads: 480 },
  { name: 'Jun', listens: 239, downloads: 380 },
  { name: 'Jul', listens: 349, downloads: 430 },
];

export const DashboardAnalytics = () => {
  return (
    <Card className="backend-card mb-8" id="dashboard-analytics-card">
      <CardHeader className="pb-2" id="dashboard-analytics-header">
        <CardTitle className="text-lg font-medium">Analytics Overview</CardTitle>
      </CardHeader>
      <CardContent id="dashboard-analytics-content">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart
            data={dummyData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="listens" stroke="#8884d8" activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="downloads" stroke="#82ca9d" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
