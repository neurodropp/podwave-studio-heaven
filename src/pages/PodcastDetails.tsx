
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { PodcastMainContent } from "@/components/podcast/PodcastMainContent";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";
import { PodcastPlatforms } from "@/components/podcast/PodcastPlatforms";
import { filterPublishedEpisodes } from "@/utils/dateFilters";
import { EntityLayout } from "@/components/common/entity/EntityLayout";
import { EntityHeader } from "@/components/common/entity/EntityHeader";
import { EntityLoadingState } from "@/components/common/entity/EntityLoadingState";
import { EntityErrorState } from "@/components/common/entity/EntityErrorState";
import { EntitySection } from "@/components/common/entity/EntityLayout";
import { usePodcastData } from "@/hooks/usePodcastData";
import { UUID_REGEX } from "@/lib/utils";
import { Episode } from "@/types/podcast";

type PodcastParams = {
  publisherSlug?: string;
  podcastSlug?: string;
  id?: string;
}

// Define a type that matches the EpisodeList component's expectations
interface EpisodeWithOnClick {
  id: string;
  title: string;
  episodeNumber: number;
  duration: number;
  listens: number;
  downloads: number;
  listeningTime: number;
  publishDate: string;
  publish_date: string;
  podcastId: string;
  type: string;
  explicit: string;
  description: string;
  audioFile: null;
  season: number;
  slug: string;
  onClick: () => void;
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
      <EntityErrorState
        title="Invalid Podcast ID"
        message="The podcast ID format is invalid."
      />
    );
  }

  if (isLoading) {
    return <EntityLoadingState message="Loading podcast details..." />;
  }

  if (error) {
    return (
      <EntityErrorState
        title="Error Loading Podcast"
        message={error instanceof Error ? error.message : 'An unexpected error occurred'}
      />
    );
  }

  if (!podcast) {
    return (
      <EntityErrorState
        title="Podcast Not Found"
        message="The podcast you're looking for doesn't exist."
      />
    );
  }

  // Transform episodes for the EpisodeList component
  const episodes = podcast.episodes || [];
  
  const transformedEpisodes: EpisodeWithOnClick[] = episodes.map((episode: any) => {
    const episodeBase = {
      id: episode.id,
      title: episode.title,
      episodeNumber: episode.episodeNumber || episode.episode_number || 0,
      duration: episode.duration || 0,
      listens: episode.listens || 0,
      downloads: episode.downloads || 0,
      listeningTime: episode.listeningTime || episode.duration || 0,
      publishDate: episode.publishDate || episode.publish_date || new Date().toISOString(),
      publish_date: episode.publishDate || episode.publish_date || new Date().toISOString(),
      podcastId: episode.podcastId || episode.podcast_id || podcast.id,
      type: episode.type || 'full',
      explicit: episode.explicit ? 'true' : 'false',
      description: episode.description || '',
      audioFile: null, // Required by Episode type
      season: episode.season_number || episode.season || 1,
      slug: episode.slug || '',
    };
    
    let episodeUrl;
    if (publisherSlug && podcastSlug && episode.slug) {
      // Use slug-based URL
      episodeUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${episode.slug}`;
    } else {
      // Fallback to legacy URL
      episodeUrl = `/podcast/${podcast.id}/episode/${episode.id}`;
    }
    
    return {
      ...episodeBase,
      onClick: () => navigate(episodeUrl)
    };
  });

  // Instead of type assertion, make sure we provide the correct type to EpisodeList
  const publishedEpisodes = filterPublishedEpisodes(transformedEpisodes);

  // Ensure platforms is an array before passing it to PodcastPlatforms
  const platforms = Array.isArray(podcast.platforms) ? podcast.platforms : [];
  
  return (
    <EntityLayout>
      <EntityHeader
        title={podcast.title}
        entityType="podcast"
        onBack={() => navigate('/dashboard')}
        onEdit={() => {
          if (publisherSlug && podcastSlug) {
            navigate(`/dashboard/${publisherSlug}/${podcastSlug}/edit`);
          } else {
            navigate(`/edit-podcast/${podcast.id}`);
          }
        }}
        onDelete={() => setIsDeleteDialogOpen(true)}
        onAdd={() => {
          // Fix: Navigate to the correct route for adding an episode
          if (publisherSlug && podcastSlug) {
            navigate(`/dashboard/${publisherSlug}/${podcastSlug}/new-episode`);
          } else {
            navigate(`/new-episode?podcastId=${podcast.id}`);
          }
        }}
        addLabel="Add Episode"
      />

      <div className="grid gap-8 md:grid-cols-[300px_1fr] mb-8">
        <div>
          <img
            src={podcast.coverImage || podcast.coverImageUrl}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>

        <PodcastMainContent 
          podcast={{
            ...podcast,
            totalListens: podcast.totalListens || 0,
            totalDownloads: podcast.totalDownloads || 0,
            totalListeningTime: podcast.totalListeningTime || 0
          }} 
        />
      </div>

      <PodcastAnalytics podcast={podcast} />
      
      <EntitySection>
        <PodcastPlatforms platforms={platforms} />
      </EntitySection>

      <EntitySection title="Episodes">
        {publishedEpisodes.length > 0 ? (
          <EpisodeList
            episodes={publishedEpisodes}
            podcastId={podcast.id}
            publisherSlug={publisherSlug}
            podcastSlug={podcastSlug}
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
        ) : (
          <p className="text-gray-500">No published episodes yet.</p>
        )}
      </EntitySection>

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Podcast"
        description="Are you sure you want to delete this podcast? This action cannot be undone and will delete all associated episodes."
      />
    </EntityLayout>
  );
};

export default PodcastDetails;
