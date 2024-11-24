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
import { PodcastHeader } from "@/components/podcast/PodcastHeader";
import { PodcastStats } from "@/components/podcast/PodcastStats";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";

// Split into smaller components to reduce file size
const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: podcast, isLoading, error } = useQuery({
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

      if (error) {
        if (error.code === '22P02') {
          throw new Error('Invalid podcast ID format');
        }
        throw error;
      }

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

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Podcast</h1>
          <p className="text-gray-600 mb-6">
            {error instanceof Error ? error.message : 'An unexpected error occurred'}
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!podcast) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Podcast Not Found</h1>
          <p className="text-gray-600 mb-6">The podcast you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <PodcastHeader
        title={podcast.title}
        id={id || ''}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />

      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        <div>
          <img
            src={podcast.coverImage}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>

        <div className="space-y-6">
          <p className="text-gray-700">{podcast.description}</p>
          <PodcastStats podcast={podcast} />
        </div>
      </div>

      <PodcastAnalytics podcast={podcast} />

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
  );
};

export default PodcastDetails;

// New component files:
<lov-write file_path="src/components/podcast/PodcastHeader.tsx">
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PodcastHeaderProps {
  title: string;
  id: string;
  onDelete: () => void;
}

export const PodcastHeader = ({ title, id, onDelete }: PodcastHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      <div className="flex gap-4">
        <Button onClick={() => navigate(`/edit-podcast/${id}`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Podcast
        </Button>
        <Button
          variant="destructive"
          onClick={onDelete}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Podcast
        </Button>
      </div>
    </div>
  );
};