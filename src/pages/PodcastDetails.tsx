import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PodcastErrorState } from "@/components/podcast/PodcastErrorState";
import { PodcastDetailsContent } from "@/components/podcast/PodcastDetailsContent";
import { UUID_REGEX } from "@/lib/utils";
import { usePodcastData } from "@/hooks/usePodcastData";

type PodcastParams = {
  publisherSlug?: string;
  podcastSlug?: string;
  id?: string;
}

const PodcastDetails = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug, id } = params as PodcastParams;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Determine if we're using legacy route or slug route
  const isLegacyRoute = !!id;
  const isValidUUID = id && UUID_REGEX.test(id);
  const podcastIdentifier = podcastSlug || id;

  const { data: podcast, isLoading, error } = usePodcastData(podcastIdentifier, isLegacyRoute);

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

  if (isLegacyRoute && !isValidUUID) {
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
      id={podcast.id}
      publisherSlug={publisherSlug || podcast.publisher?.slug}
      podcastSlug={podcastSlug || podcast.slug}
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
