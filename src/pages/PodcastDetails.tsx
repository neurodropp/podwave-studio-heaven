import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit, Rss } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { SortControls } from "@/components/podcast/SortControls";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'episodes' | 'listeningTime'>('views');
  const [sortField, setSortField] = useState<'listens' | 'downloads' | 'episodes' | 'listeningTime'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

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
    episodes: [
      {
        id: "1",
        title: "Episode 1",
        listens: 150,
        downloads: 80,
        listeningTime: 1200,
        publishDate: "2024-01-15",
      },
      {
        id: "2",
        title: "Episode 2",
        listens: 300,
        downloads: 160,
        listeningTime: 1800,
        publishDate: "2024-02-01",
      },
    ],
    analytics: {
      views: [
        { date: "2024-01", value: 150 },
        { date: "2024-02", value: 300 },
        { date: "2024-03", value: 450 },
      ],
      downloads: [
        { date: "2024-01", value: 80 },
        { date: "2024-02", value: 160 },
        { date: "2024-03", value: 240 },
      ],
      episodes: [
        { date: "2024-01", value: 4 },
        { date: "2024-02", value: 8 },
        { date: "2024-03", value: 12 },
      ],
      listeningTime: [
        { date: "2024-01", value: 1200 },
        { date: "2024-02", value: 2400 },
        { date: "2024-03", value: 3600 },
      ],
    },
  };

  const handleSort = (field: 'listens' | 'downloads' | 'episodes' | 'listeningTime') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedEpisodes = [...podcast.episodes].sort((a, b) => {
    let valueA: number;
    let valueB: number;

    switch (sortField) {
      case 'listens':
        valueA = a.listens;
        valueB = b.listens;
        break;
      case 'downloads':
        valueA = a.downloads;
        valueB = b.downloads;
        break;
      case 'listeningTime':
        valueA = a.listeningTime;
        valueB = b.listeningTime;
        break;
      default:
        return 0;
    }

    return sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
  });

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
        <Card className="cursor-pointer transition-colors hover:bg-gray-100" onClick={() => setSelectedMetric('views')}>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.totalListens.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Views</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer transition-colors hover:bg-gray-100" onClick={() => setSelectedMetric('downloads')}>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.totalDownloads.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Downloads</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer transition-colors hover:bg-gray-100" onClick={() => setSelectedMetric('episodes')}>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{podcast.episodeCount}</div>
            <div className="text-sm text-gray-500">Episodes</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer transition-colors hover:bg-gray-100" onClick={() => setSelectedMetric('listeningTime')}>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{formatListeningTime(podcast.totalListeningTime)}</div>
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
              <LineChart data={podcast.analytics[selectedMetric]}>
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

      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Episodes</h2>
      </div>

      <SortControls onSort={handleSort} />

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Publish Date</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Downloads</TableHead>
                <TableHead>Listening Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedEpisodes.map((episode) => (
                <TableRow key={episode.id}>
                  <TableCell>{episode.title}</TableCell>
                  <TableCell>{new Date(episode.publishDate).toLocaleDateString()}</TableCell>
                  <TableCell>{episode.listens.toLocaleString()}</TableCell>
                  <TableCell>{episode.downloads.toLocaleString()}</TableCell>
                  <TableCell>{formatListeningTime(episode.listeningTime)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PodcastDetails;