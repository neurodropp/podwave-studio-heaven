import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { toast } from "@/components/ui/use-toast";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { DateRange } from "react-day-picker";
import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: podcast, isLoading } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      // Replace with actual API call to fetch podcast by id
      return {
        id,
        title: "Understanding React Hooks",
        description: "A deep dive into React Hooks.",
        coverImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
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
    },
  });

  const handleDelete = async () => {
    try {
      // Here you would typically make an API call to delete the podcast
      console.log("Deleting podcast:", id);
      toast({
        title: "Success",
        description: "Podcast has been deleted successfully!",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete podcast. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getFilteredData = () => {
    const today = startOfDay(new Date());
    const yesterday = subDays(today, 1);
    
    if (timeRange === 'custom' && dateRange?.from && dateRange?.to) {
      return podcast?.analytics[selectedMetric].filter(item => {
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
        return podcast?.analytics[selectedMetric];
    }

    return podcast?.analytics[selectedMetric].filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= yesterday;
    });
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{podcast?.title}</h1>
          <div className="flex gap-4">
            <Button onClick={() => navigate(`/edit-podcast/${id}`)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Podcast
            </Button>
            <Button
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Podcast
            </Button>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-[300px_1fr]">
          <div className="space-y-4">
            <img
              src={podcast.coverImage}
              alt={podcast.title}
              className="aspect-square w-full rounded-lg object-cover shadow-lg"
            />
          </div>

          <div className="space-y-6">
            <p className="text-gray-700">{podcast.description}</p>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  <div className="text-2xl font-bold">{formatListeningTime(podcast.totalListeningTime)}</div>
                  <div className="text-sm text-gray-500">Total Listening Time</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="flex gap-4">
            <Button
              variant={selectedMetric === 'views' ? 'default' : 'outline'}
              onClick={() => setSelectedMetric('views')}
            >
              Views
            </Button>
            <Button
              variant={selectedMetric === 'downloads' ? 'default' : 'outline'}
              onClick={() => setSelectedMetric('downloads')}
            >
              Downloads
            </Button>
            <Button
              variant={selectedMetric === 'listeningTime' ? 'default' : 'outline'}
              onClick={() => setSelectedMetric('listeningTime')}
            >
              Listening Time
            </Button>
          </div>

          <EpisodeAnalyticsChart
            selectedMetric={selectedMetric}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            dateRange={dateRange}
            setDateRange={setDateRange}
            data={getFilteredData() || []}
          />
        </div>

        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title="Delete Podcast"
          description="Are you sure you want to delete this podcast? This action cannot be undone and will delete all associated episodes."
        />
      </div>
    </div>
  );
};

export default PodcastDetails;