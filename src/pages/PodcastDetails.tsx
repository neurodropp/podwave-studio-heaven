
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PodcastErrorState } from "@/components/podcast/PodcastErrorState";
import { PodcastDetailsContent } from "@/components/podcast/PodcastDetailsContent";
import { UUID_REGEX } from "@/lib/utils";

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

      // Ensure episodes data is properly formatted
      const episodes = data.episodes ? data.episodes.map((episode: any) => ({
        id: episode.id,
        title: episode.title,
        episodeNumber: episode.episode_number,
        duration: episode.duration,
        listens: episode.view_count || 0,
        downloads: episode.downloads || 0,
        listeningTime: episode.duration || 0,
        publishDate: episode.publish_date,
        podcast_id: episode.podcast_id
      })) : [];

      // Transform platforms data to match Platform interface
      const platforms = Array.isArray(data.platforms) 
        ? data.platforms.map((platform: any) => ({
            name: String(platform.name || ''),
            icon: String(platform.icon || 'default')
          })).filter(p => p.name && p.icon)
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
        author: data.author,
        category: data.category,
        language: data.language,
        explicit: data.explicit,
        copyright: data.copyright,
        website: data.website,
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
      <PodcastErrorState 
        title="Invalid Podcast ID"
        message="The podcast ID format is invalid."
      />
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <PodcastErrorState 
        title="Error Loading Podcast"
        message={error instanceof Error ? error.message : 'An unexpected error occurred'}
      />
    );
  }

  if (!podcast) {
    return (
      <PodcastErrorState 
        title="Podcast Not Found"
        message="The podcast you're looking for doesn't exist."
      />
    );
  }

  return (
    <PodcastDetailsContent
      podcast={podcast}
      id={id}
      isDeleteDialogOpen={isDeleteDialogOpen}
      setIsDeleteDialogOpen={setIsDeleteDialogOpen}
      handleDelete={handleDelete}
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
  );
};

export default PodcastDetails;
