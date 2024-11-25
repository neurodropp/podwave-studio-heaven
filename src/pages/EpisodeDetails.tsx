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
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EpisodeInformation } from "@/components/episode/EpisodeInformation";

const EpisodeDetails = () => {
  const { id: podcastId, episodeId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ['episode', episodeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            title,
            cover_image_url
          )
        `)
        .eq('id', episodeId)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Episode not found');

      return {
        ...data,
        coverImage: data.podcasts.cover_image_url,
        totalListens: 500, // Placeholder data
        totalDownloads: 300, // Placeholder data
        totalListeningTime: 25000, // Placeholder data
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
    }
  });

  const getFilteredData = () => {
    if (!episode) return [];
    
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
      const { error } = await supabase
        .from('episodes')
        .delete()
        .eq('id', episodeId);

      if (error) throw error;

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

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error || !episode) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Episode</h1>
          <p className="text-gray-600 mb-6">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="link"
            className="text-blue-600 hover:text-blue-800"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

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

        <EpisodeInformation episode={episode} />

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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