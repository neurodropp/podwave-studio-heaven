import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { PodcastHeader } from "@/components/podcast/PodcastHeader";
import { PodcastStats } from "@/components/podcast/PodcastStats";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";
import { PodcastPlatforms } from "@/components/podcast/PodcastPlatforms";
import { Platform } from "@/types/podcast";
import { Json } from "@/integrations/supabase/types";

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Validate UUID format
  const isValidUUID = id && UUID_REGEX.test(id);

  const { data: podcast, isLoading, error } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      if (!isValidUUID) {
        throw new Error('Invalid podcast ID format');
      }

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

      // Transform platforms data to match Platform interface
      const platforms: Platform[] = Array.isArray(data.platforms) 
        ? (data.platforms as Json[]).map(platform => {
            if (typeof platform === 'object' && platform !== null) {
              return {
                name: String(platform.name || ''),
                icon: String(platform.icon || '')
              };
            }
            return { name: '', icon: '' };
          }).filter(p => p.name && p.icon)
        : [];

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
        platforms,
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
    enabled: !!id,
  });

  const handleDelete = async () => {
    try {
      if (!id || !isValidUUID) return;
      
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

  if (!isValidUUID) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Podcast ID</h1>
          <p className="text-gray-600 mb-6">The podcast ID format is invalid.</p>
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
        id={id}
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

      <PodcastPlatforms platforms={podcast.platforms || []} />

      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
        <EpisodeList
          episodes={podcast.episodes}
          podcastId={id}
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