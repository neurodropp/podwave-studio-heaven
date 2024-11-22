import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit, Rss } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data - replace with actual data fetching
  const podcast = {
    id,
    title: "Tech Talk Weekly",
    description: "Latest in technology and development",
    coverImage: "/placeholder.svg",
    episodeCount: 12,
    totalListens: 1500,
    totalDownloads: 800,
    totalListeningTime: 3600,
    rssLink: `/rss/${id}`,
    analytics: [
      { date: "2024-01", views: 150, downloads: 80 },
      { date: "2024-02", views: 300, downloads: 160 },
      { date: "2024-03", views: 450, downloads: 240 },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{podcast.title}</h1>
          <p className="mt-1 text-sm text-gray-500">{podcast.description}</p>
        </div>
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={() => window.open(podcast.rssLink, "_blank")}
          >
            <Rss className="mr-2 h-4 w-4" />
            RSS Feed
          </Button>
          <Button onClick={() => navigate(`/edit-podcast/${id}`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Podcast
          </Button>
        </div>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.totalListens.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Views</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.totalDownloads.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Downloads</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.episodeCount}</div>
            <div className="text-sm text-gray-500">Episodes</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{formatListeningTime(podcast.totalListeningTime)}</div>
            <div className="text-sm text-gray-500">Total Listening Time</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Analytics Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={podcast.analytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke="#8884d8" name="Views" />
                <Line type="monotone" dataKey="downloads" stroke="#82ca9d" name="Downloads" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PodcastDetails;