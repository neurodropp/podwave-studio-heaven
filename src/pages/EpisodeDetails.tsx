import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, ArrowLeft, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { DateRange } from "react-day-picker";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/components/ui/use-toast";

const EpisodeDetails = () => {
  const { id: podcastId, episodeId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const episode = {
    id: episodeId,
    title: "Understanding React Hooks",
    description: "In this episode, we dive deep into React Hooks, exploring how they work and best practices for using them effectively in your applications. We'll cover useState, useEffect, and custom hooks with practical examples.",
    coverImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    publishDate: "2024-02-15",
    duration: 1800,
    episodeNumber: 1,
    season: 1,
    totalListens: 500,
    totalDownloads: 300,
    totalListeningTime: 25000,
    author: "John Doe",
    type: "full",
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

  const getFilteredData = () => {
    const today = startOfDay(new Date());
    const yesterday = subDays(today, 1);
    
    if (timeRange === 'custom' && dateRange?.from && dateRange?.to) {
      return episode.analytics[selectedMetric].filter(item => {
        const itemDate = new Date(item.date);
        return isWithinInterval(itemDate, { start: dateRange.from!, end: dateRange.to! });
      });
    }

    let startDate;
    switch (timeRange) {
      case 'week':
        startDate = subDays(yesterday, 6);
        break;
      case '30days':
        startDate = subDays(today, 30);
        break;
      case '3months':
        startDate = subMonths(today, 3);
        break;
      default:
        return episode.analytics[selectedMetric];
    }

    return episode.analytics[selectedMetric].filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= yesterday;
    });
  };

  const handleDelete = async () => {
    try {
      console.log("Deleting episode:", episodeId);
      toast({
        title: "Success",
        description: "Episode has been deleted successfully!",
      });
      navigate(`/podcast/${podcastId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete episode. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate(`/podcast/${podcastId}`)}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">{episode.title}</h1>
          </div>
          <div className="flex gap-4">
            <Button onClick={() => {
              if (!podcastId || !episodeId) return;
              navigate(`/edit-episode/${podcastId}/${episodeId}`);
            }}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Episode
            </Button>
            <Button
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Episode
            </Button>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-[300px_1fr]">
          <div className="space-y-4">
            <img
              src={episode.coverImage}
              alt={episode.title}
              className="aspect-square w-full rounded-lg object-cover shadow-lg"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <span>Author: {episode.author}</span>
                <span>Type: {episode.type}</span>
                <span>Season {episode.season}</span>
                <span>Episode {episode.episodeNumber}</span>
                <span>Duration: {formatListeningTime(episode.duration)}</span>
                <span>Published: {new Date(episode.publishDate).toLocaleDateString()}</span>
              </div>
            </div>

            <p className="text-gray-700">{episode.description}</p>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{episode.totalListens.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Total Views</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{episode.totalDownloads.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Total Downloads</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{formatListeningTime(episode.totalListeningTime)}</div>
                  <div className="text-sm text-gray-500">Total Listening Time</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <EpisodeAnalyticsChart
        selectedMetric={selectedMetric}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        dateRange={dateRange}
        setDateRange={setDateRange}
        data={getFilteredData()}
      />

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Episode"
        description="Are you sure you want to delete this episode? This action cannot be undone."
      />
    </div>
  );
};

export default EpisodeDetails;
