
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeInformation } from "@/components/episode/EpisodeInformation";
import { EpisodeAnalyticsSection } from "@/components/episode/EpisodeAnalyticsSection";
import { UUID_REGEX } from "@/lib/utils";
import { EntityLayout } from "@/components/common/entity/EntityLayout";
import { EntityHeader } from "@/components/common/entity/EntityHeader";
import { EntityLoadingState } from "@/components/common/entity/EntityLoadingState";
import { EntityErrorState } from "@/components/common/entity/EntityErrorState";
import { EntitySection } from "@/components/common/entity/EntityLayout";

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
      <EntityErrorState
        title="Invalid Episode ID"
        message="The episode ID format is invalid."
      />
    );
  }

  if (isLoading) {
    return <EntityLoadingState message="Loading episode details..." />;
  }

  if (error || !episode) {
    return (
      <EntityErrorState
        title="Error Loading Episode"
        message={error instanceof Error ? error.message : "An unexpected error occurred"}
      />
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
    <EntityLayout>
      <EntityHeader
        title={episode.title}
        entityType="episode"
        onBack={handleBack}
        onEdit={handleEdit}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />

      <EntitySection>
        <EpisodeInformation episode={episodeInfo} />
      </EntitySection>

      <EntitySection>
        {episode.id && <EpisodeAnalyticsSection episodeId={episode.id} />}
      </EntitySection>

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Episode"
        description="Are you sure you want to delete this episode? This action cannot be undone."
      />
    </EntityLayout>
  );
};

export default EpisodeDetails;
