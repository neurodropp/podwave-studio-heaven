import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/hooks/use-toast";
import { EpisodeAnalyticsChart } from "@/components/episode/EpisodeAnalyticsChart";
import { DateRange } from "react-day-picker";
import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { EpisodeList } from "@/components/podcast/EpisodeList";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'downloads' | 'listeningTime'>('views');
  const [timeRange, setTimeRange] = useState<'week' | '30days' | '3months' | 'all' | 'custom'>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: podcast, isLoading } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) throw new Error('Podcast not found');

      const episodes = data.episodes?.map((episode: any) => ({
        id: episode.id,
        title: episode.title,
        episodeNumber: episode.episode_number,
        duration: episode.duration,
        listens: 0,
        downloads: 0,
        listeningTime: episode.duration,
        publishDate: episode.publish_date
      })) || [];

      return {
        id: data.id,
        title: data.title,
        description: data.description,
        coverImage: data.cover_image_url || '/placeholder.svg',
        totalListens: 0,
        totalDownloads: 0,
        totalListeningTime: data.episodes?.reduce((acc: number, episode: any) => 
          acc + (episode.duration || 0), 0) || 0,
        episodes,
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
  });

  const handleDelete = async () => {
    try {
      if (!id) return;
      
      const { error } = await supabase
        .from('podcasts')
        .delete()
        .eq('id', id);

      if (error) throw error;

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
    if (!podcast?.analytics?.[selectedMetric]) return [];

    const today = startOfDay(new Date());
    const yesterday = subDays(today, 1);
    
    if (timeRange === 'custom' && dateRange?.from && dateRange?.to) {
      return podcast.analytics[selectedMetric].filter(item => {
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
        return podcast.analytics[selectedMetric];
    }

    return podcast.analytics[selectedMetric].filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= yesterday;
    });
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!podcast) {
    return <div>Podcast not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{podcast.title}</h1>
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
                  <div className="text-2xl font-bold">{(podcast.totalListens || 0).toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Total Views</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{(podcast.totalDownloads || 0).toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Total Downloads</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{formatListeningTime(podcast.totalListeningTime || 0)}</div>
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
            data={getFilteredData()}
          />
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
          <EpisodeList
            episodes={podcast.episodes}
            podcastId={id || ''}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={(field) => {
              if (field === sortField) {
                setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
              } else {
                setSortField(field);
                setSortDirection('desc');
              }
            }}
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