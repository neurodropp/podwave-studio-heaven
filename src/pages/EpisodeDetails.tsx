import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const EpisodeDetails = () => {
  const { id, episodeId } = useParams();
  const navigate = useNavigate();
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');

  // Mock data - replace with actual data fetching
  const episode = {
    id: episodeId,
    title: "Understanding React Hooks",
    description: "Deep dive into React Hooks",
    publishDate: "2024-02-15",
    duration: 1800,
    totalListens: 500,
    totalDownloads: 300,
    totalListeningTime: 25000,
    analytics: {
      views: [
        { date: "2024-01", value: 100 },
        { date: "2024-02", value: 200 },
        { date: "2024-03", value: 500 },
      ],
      downloads: [
        { date: "2024-01", value: 50 },
        { date: "2024-02", value: 150 },
        { date: "2024-03", value: 300 },
      ],
      listeningTime: [
        { date: "2024-01", value: 5000 },
        { date: "2024-02", value: 10000 },
        { date: "2024-03", value: 25000 },
      ],
    },
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{episode.title}</h1>
          <p className="mt-1 text-sm text-gray-500">{episode.description}</p>
        </div>
        <Button onClick={() => navigate(`/edit-episode/${id}/${episodeId}`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Episode
        </Button>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card 
          className="cursor-pointer transition-colors hover:bg-gray-100" 
          onClick={() => setSelectedMetric('views')}
        >
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{episode.totalListens.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Views</div>
          </CardContent>
        </Card>
        <Card 
          className="cursor-pointer transition-colors hover:bg-gray-100" 
          onClick={() => setSelectedMetric('downloads')}
        >
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{episode.totalDownloads.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Downloads</div>
          </CardContent>
        </Card>
        <Card 
          className="cursor-pointer transition-colors hover:bg-gray-100" 
          onClick={() => setSelectedMetric('listeningTime')}
        >
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{formatListeningTime(episode.totalListeningTime)}</div>
            <div className="text-sm text-gray-500">Total Listening Time</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Analytics Overview - {selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={episode.analytics[selectedMetric]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8884d8" 
                  name={selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EpisodeDetails;