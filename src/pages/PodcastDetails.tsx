
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PodcastErrorState } from "@/components/podcast/PodcastErrorState";
import { PodcastDetailsContent } from "@/components/podcast/PodcastDetailsContent";
import { UUID_REGEX } from "@/lib/utils";
import { usePodcastData } from "@/hooks/usePodcastData";

const PodcastDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('publishDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Validate UUID format
  const isValidUUID = id && UUID_REGEX.test(id);

  const { data: podcast, isLoading, error } = usePodcastData(id);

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
      id={id || ''}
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
