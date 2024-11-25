import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { DateRange } from "react-day-picker";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { EpisodeHeader } from "@/components/episode/EpisodeHeader";
import { EpisodeInfo } from "@/components/episode/EpisodeInfo";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UUID_REGEX } from "@/lib/utils";

const EpisodeDetails = () => {
  const { id: podcastId, episodeId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Validate UUID format
  const isValidUUID = episodeId && UUID_REGEX.test(episodeId);

  const { data: episode, isLoading } = useQuery({
    queryKey: ['episode', episodeId],
    queryFn: async () => {
      if (!isValidUUID) {
        throw new Error('Invalid episode ID format');
      }

      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            title,
            author,
            cover_image_url
          )
        `)
        .eq('id', episodeId)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Episode not found');

      return {
        id: data.id,
        title: data.title,
        description: data.description,
        coverImage: data.image_url || data.podcasts.cover_image_url,
        publishDate: data.publish_date,
        duration: data.duration,
        episodeNumber: data.episode_number,
        season: data.season_number || 1,
        totalListens: 0, // These would come from analytics
        totalDownloads: 0,
        totalListeningTime: data.duration,
        author: data.podcasts.author,
        type: data.type,
        analytics: {
          views: [
            { date: "2024-01", value: 0 },
            { date: "2024-02", value: 0 },
            { date: "2024-03", value: 0 },
          ],
          downloads: [
            { date: "2024-01", value: 0 },
            { date: "2024-02", value: 0 },
            { date: "2024-03", value: 0 },
          ],
          listeningTime: [
            { date: "2024-01", value: 0 },
            { date: "2024-02", value: 0 },
            { date: "2024-03", value: 0 },
          ],
        },
      };
    },
    enabled: isValidUUID
  });

  const handleDelete = async () => {
    try {
      if (!isValidUUID) return;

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

  if (!isValidUUID) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Episode ID</h1>
          <p className="text-gray-600 mb-6">The episode ID format is invalid.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!episode) {
    return <div>Episode not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <EpisodeHeader
          title={episode.title}
          podcastId={podcastId || ''}
          episodeId={episodeId || ''}
          onDeleteClick={() => setIsDeleteDialogOpen(true)}
        />

        <EpisodeInfo episode={episode} />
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

  function getFilteredData() {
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
  }
};

export default EpisodeDetails;