import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeInformation } from "@/components/episode/EpisodeInformation";
import { EpisodeHeader } from "@/components/episode/EpisodeHeader";
import { EpisodeAnalyticsSection } from "@/components/episode/EpisodeAnalyticsSection";
import { UUID_REGEX } from "@/lib/utils";
import { BackToDashboard } from "@/components/common/BackToDashboard";

type EpisodeParams = {
  publisherSlug?: string;
  podcastSlug?: string;
  episodeSlug?: string;
  id?: string;
  episodeId?: string;
}

const EpisodeDetails = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug, episodeSlug, id: podcastId, episodeId } = params as EpisodeParams;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Determine if we're using legacy route or slug route
  const isLegacyRoute = !!(podcastId && episodeId);
  const isValidEpisodeId = episodeId && UUID_REGEX.test(episodeId);
  const episodeIdentifier = episodeSlug || episodeId;
  const useSlugUrls = !!(publisherSlug && podcastSlug && episodeSlug);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ['episode', episodeIdentifier],
    queryFn: async () => {
      if (isLegacyRoute && !isValidEpisodeId) {
        throw new Error('Invalid episode ID format');
      }
      
      let query = supabase.from('episodes').select(`
        *,
        podcasts (
          id,
          title,
          cover_image_url,
          slug,
          publisher:publishers(id, name, slug)
        )
      `);
      
      if (isLegacyRoute) {
        // Legacy route using ID
        query = query.eq('id', episodeId);
      } else {
        // New route using slug
        query = query.eq('slug', episodeSlug);
        
        // Add podcast slug condition if available
        if (podcastSlug) {
          query = query.eq('podcasts.slug', podcastSlug);
        }
      }

      const { data, error } = await query.single();

      if (error) throw error;
      if (!data) throw new Error('Episode not found');

      return {
        ...data,
        coverImage: data.podcasts.cover_image_url,
        publisherSlug: data.podcasts.publisher?.slug,
        podcastSlug: data.podcasts.slug,
      };
    },
    enabled: !!(episodeIdentifier && (isLegacyRoute ? isValidEpisodeId : true)),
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
        description: "Episode has been deleted successfully!",
      });
      
      if (useSlugUrls) {
        navigate(`/dashboard/${publisherSlug}/${podcastSlug}`);
      } else {
        navigate(`/podcast/${podcastId}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete episode. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLegacyRoute && !isValidEpisodeId) {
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

  const handleBack = () => {
    if (useSlugUrls) {
      navigate(`/dashboard/${publisherSlug}/${podcastSlug}`);
    } else {
      navigate(`/podcast/${podcastId}`);
    }
  };

  const handleEdit = () => {
    if (useSlugUrls) {
      navigate(`/dashboard/${publisherSlug}/${podcastSlug}/${episodeSlug}/edit`);
    } else if (podcastId && episodeId) {
      navigate(`/edit-episode/${podcastId}/${episodeId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <BackToDashboard />
      <div className="mb-8">
        <EpisodeHeader
          title={episode.title}
          onBack={handleBack}
          onEdit={handleEdit}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />

        <EpisodeInformation episode={episodeInfo} />

        {episode.id && <EpisodeAnalyticsSection episodeId={episode.id} />}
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
