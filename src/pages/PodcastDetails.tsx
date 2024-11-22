import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Rss } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { DateRange } from "react-day-picker";
import { copyToClipboard } from "@/lib/clipboard";
import { useToast } from "@/hooks/use-toast";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'episodes' | 'listeningTime'>('views');
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Mock data - replace with actual data fetching
  const podcast = {
    id,
    title: "Tech Talk Weekly",
    description: "Latest in technology and development. We cover everything from web development to artificial intelligence, bringing you the most relevant tech discussions and insights.",
    author: "John Doe",
    email: "john@example.com",
    category: "Technology",
    language: "English",
    website: "https://techtalkweekly.com",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475",
    episodeCount: 12,
    totalListens: 1500,
    totalDownloads: 800,
    totalListeningTime: 3600,
    rssLink: `/rss/${id}`,
    episodes: [
      {
        id: "1",
        title: "Episode 1",
        episodeNumber: 1,
        duration: 1800,
        listens: 150,
        downloads: 80,
        listeningTime: 1200,
        publishDate: "2024-01-15",
      },
      {
        id: "2",
        title: "Episode 2",
        episodeNumber: 2,
        duration: 2400,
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

  const handleCopyRSSLink = async () => {
    const success = await copyToClipboard(podcast.rssLink);
    if (success) {
      toast({
        title: "Success",
        description: "RSS feed URL copied to clipboard!",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to copy RSS feed URL",
        variant: "destructive",
      });
    }
  };

  const handleSort = (field: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getFilteredData = () => {
    const metricKey = selectedMetric === 'episodes' ? 'episodes' : 
                     selectedMetric === 'downloads' ? 'downloads' :
                     selectedMetric === 'listeningTime' ? 'listeningTime' : 'views';
    return podcast.analytics[metricKey];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{podcast.title}</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCopyRSSLink}
            >
              <Rss className="mr-2 h-4 w-4" />
              RSS Feed
            </Button>
            <Button 
              onClick={() => navigate(`/edit-podcast/${id}`)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit Podcast
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-8 md:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <img
            src={podcast.coverImage}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>
        <div className="space-y-4">
          <p className="mt-2 text-gray-600">By {podcast.author}</p>
          <p className="mt-4 text-gray-700">{podcast.description}</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-gray-900">Category</h3>
              <p className="text-gray-600">{podcast.category}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Language</h3>
              <p className="text-gray-600">{podcast.language}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Website</h3>
              <a href={podcast.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {podcast.website}
              </a>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Contact</h3>
              <a href={`mailto:${podcast.email}`} className="text-blue-600 hover:underline">
                {podcast.email}
              </a>
            </div>
          </div>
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

      <EpisodeAnalyticsChart
        selectedMetric={selectedMetric === 'episodes' ? 'views' : selectedMetric}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        dateRange={dateRange}
        setDateRange={setDateRange}
        data={getFilteredData()}
      />

      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Episodes</h2>
      </div>

      <Card>
        <CardContent className="p-6">
          <EpisodeList 
            episodes={podcast.episodes}
            podcastId={id || ''}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default PodcastDetails;
