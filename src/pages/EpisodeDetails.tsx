import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeInformation } from "@/components/episode/EpisodeInformation";
import { EpisodeHeader } from "@/components/episode/EpisodeHeader";
import { EpisodeAnalyticsSection } from "@/components/episode/EpisodeAnalyticsSection";
import { UUID_REGEX } from "@/lib/utils";

const EpisodeDetails = () => {
  const { id: podcastId, episodeId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Validate UUID format
  const isValidEpisodeId = episodeId && UUID_REGEX.test(episodeId);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ['episode', episodeId],
    queryFn: async () => {
      if (!isValidEpisodeId) {
        throw new Error('Invalid episode ID format');
      }
      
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
      };
    },
    enabled: isValidEpisodeId,
  });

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

  if (!isValidEpisodeId) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Episode ID</h1>
          <p className="text-gray-600 mb-6">The episode ID format is invalid.</p>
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
    coverImage: episode.coverImage,
    author: episode.author,
    publisherName: episode.publisher_name,
    type: episode.type,
    season: episode.season_number,
    episodeNumber: episode.episode_number,
    duration: episode.duration,
    publishDate: episode.publish_date,
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <EpisodeHeader
          title={episode.title}
          onBack={() => navigate(`/podcast/${podcastId}`)}
          onEdit={() => {
            if (!podcastId || !episodeId) return;
            navigate(`/edit-episode/${podcastId}/${episodeId}`);
          }}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />

        <EpisodeInformation episode={episodeInfo} />

        {episodeId && <EpisodeAnalyticsSection episodeId={episodeId} />}
      </div>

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