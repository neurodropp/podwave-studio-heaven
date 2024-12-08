import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PodcastErrorState } from "@/components/podcast/PodcastErrorState";
import { PodcastDetailsContent } from "@/components/podcast/PodcastDetailsContent";
import { slugify } from "@/lib/utils";

const PodcastDetails = () => {
  const { publisherSlug, podcastSlug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: podcast, isLoading, error } = useQuery({
    queryKey: ["podcast", publisherSlug, podcastSlug],
    queryFn: async () => {
      // First get the publisher by slug
      const { data: publisher, error: publisherError } = await supabase
        .from('publishers')
        .select('id, name')
        .eq('name', publisherSlug)
        .single();

      if (publisherError) throw publisherError;
      if (!publisher) throw new Error('Publisher not found');

      // Then get the podcast using publisher ID and podcast slug
      const { data: podcasts, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*),
          publishers (
            name
          )
        `)
        .eq('publisher_id', publisher.id)
        .eq('title', podcastSlug)
        .single();

      if (error) throw error;
      if (!podcasts) throw new Error('Podcast not found');

      const episodes = podcasts.episodes?.map((episode: any) => ({
        id: episode.id,
        title: episode.title,
        episodeNumber: episode.episode_number,
        duration: episode.duration,
        listens: 0,
        downloads: 0,
        listeningTime: episode.duration,
        publishDate: episode.publish_date,
        onClick: () => {
          const episodeSlug = slugify(episode.title);
          navigate(`/dashboard/podcast/${publisherSlug}/${podcastSlug}/${episodeSlug}`);
        }
      })) || [];

      const platforms = Array.isArray(podcasts.platforms) 
        ? podcasts.platforms.map((platform: any) => ({
            name: String(platform.name || ''),
            icon: String(platform.icon || 'default')
          })).filter(p => p.name && p.icon)
        : [];

      return {
        ...podcasts,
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
  });

  const handleDelete = async () => {
    try {
      if (!podcast?.id) return;
      
      const { error } = await supabase
        .from('podcasts')
        .delete()
        .eq('id', podcast.id);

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
      id={podcast.id}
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