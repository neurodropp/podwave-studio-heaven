import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { EpisodeInformation } from "@/components/episode/EpisodeInformation";
import { EpisodeHeader } from "@/components/episode/EpisodeHeader";
import { EpisodeAnalyticsSection } from "@/components/episode/EpisodeAnalyticsSection";
import { slugify } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

interface PodcastData {
  id: string;
  title: string;
  cover_image_url: string | null;
  publishers: {
    name: string;
  };
}

const EpisodeDetails = () => {
  const { publisherSlug, podcastSlug, episodeSlug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ['episode', publisherSlug, podcastSlug, episodeSlug],
    queryFn: async () => {
      const { data: episodes, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            id,
            title,
            cover_image_url,
            publishers (
              name
            )
          )
        `)
        .eq('podcasts.publishers.name->slug', publisherSlug)
        .eq('podcasts.title->slug', podcastSlug)
        .eq('title->slug', episodeSlug)
        .single();

      if (error) throw error;
      if (!episodes) throw new Error('Episode not found');

      return episodes;
    },
  });

  const handleDelete = async () => {
    try {
      if (!episode?.id) return;

      const { error } = await supabase
        .from('episodes')
        .delete()
        .eq('id', episode.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Episode deleted successfully",
      });

      navigate(`/podcast/${publisherSlug}/${podcastSlug}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete episode",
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

  const episodeInfo = {
    title: episode.title,
    description: episode.description,
    imageUrl: episode.image_url,
    coverImage: episode.podcasts.cover_image_url,
    author: episode.author,
    publisherName: episode.podcasts.publishers.name,
    type: episode.type,
    season: episode.season_number,
    episodeNumber: episode.episode_number,
    duration: episode.duration,
    publishDate: episode.publish_date
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/podcast/${publisherSlug}/${podcastSlug}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Podcast
        </Button>

        <EpisodeHeader
          title={episode.title}
          onBack={() => navigate(`/podcast/${publisherSlug}/${podcastSlug}`)}
          onEdit={() => navigate(`/edit-episode/${publisherSlug}/${podcastSlug}/${episodeSlug}`)}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />

        <EpisodeInformation episode={episodeInfo} />

        <EpisodeAnalyticsSection episodeId={episode.id} />

        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title="Delete Episode"
          description="Are you sure you want to delete this episode? This action cannot be undone."
        />
      </div>
    </div>
  );
};

export default EpisodeDetails;