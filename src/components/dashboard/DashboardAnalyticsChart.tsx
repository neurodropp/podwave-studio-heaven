
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatListeningTime } from "@/lib/utils";
import { DashboardAnalyticsDataPoint } from "@/hooks/useDashboardAnalytics";

interface DashboardAnalyticsChartProps {
  data: DashboardAnalyticsDataPoint[];
}

export const DashboardAnalyticsChart = ({ data }: DashboardAnalyticsChartProps) => {
  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip 
            formatter={(value: number, name: string) => {
              if (name === 'listeningTime') {
                return [formatListeningTime(value), 'Listening Time'];
              }
              return [value, name.charAt(0).toUpperCase() + name.slice(1)];
            }}
          />
          <Legend />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="views" 
            stroke="#8884d8" 
            name="Views"
          />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="downloads" 
            stroke="#82ca9d"
            name="Downloads" 
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="listeningTime" 
            stroke="#ffc658"
            name="Listening Time" 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
