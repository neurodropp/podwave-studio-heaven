
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { PodcastHeader } from "@/components/podcast/PodcastHeader";
import { PodcastMainContent } from "@/components/podcast/PodcastMainContent";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";
import { PodcastPlatforms } from "@/components/podcast/PodcastPlatforms";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { useNavigate } from "react-router-dom";
import { filterPublishedEpisodes } from "@/utils/dateFilters";

interface PodcastDetailsContentProps {
  podcast: any;
  id: string;
  publisherSlug?: string;
  podcastSlug?: string;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
  handleDelete: () => void;
  sortField: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime';
  sortDirection: 'asc' | 'desc';
  onSort: (field: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime') => void;
}

// Define a local Episode interface that matches exactly what EpisodeList expects
interface EpisodeWithClick {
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

export const PodcastDetailsContent = ({
  podcast,
  id,
  publisherSlug,
  podcastSlug,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  handleDelete,
  sortField,
  sortDirection,
  onSort
}: PodcastDetailsContentProps) => {
  const navigate = useNavigate();

  // Ensure podcast.episodes exists before trying to map it
  const episodes = podcast.episodes || [];
  
  console.log('Podcast data in PodcastDetailsContent:', podcast);
  console.log('Raw episodes in PodcastDetailsContent:', episodes);

  // Use slug-based URLs if available, otherwise fall back to ID-based
  const useSlugUrl = !!(publisherSlug && podcastSlug);
  
  // Transform episodes to the format needed by EpisodeList
  const transformedEpisodes: EpisodeWithClick[] = episodes.map((episode: any) => {
    const episodeBase = {
      id: episode.id,
      title: episode.title,
      episodeNumber: episode.episodeNumber || episode.episode_number || 0,
      duration: episode.duration || 0,
      listens: episode.listens || 0, // Default to 0 if not present
      downloads: episode.downloads || 0,
      listeningTime: episode.listeningTime || episode.duration || 0,
      publishDate: episode.publishDate || episode.publish_date || new Date().toISOString(),
      publish_date: episode.publishDate || episode.publish_date || new Date().toISOString(),
      podcastId: episode.podcastId || episode.podcast_id || id,
      type: episode.type || 'full',
      explicit: episode.explicit ? 'true' : 'false',
      description: episode.description || '',
      audioFile: null, // Required by Episode type
      season: episode.season_number || episode.season || 1,
      slug: episode.slug || '',
    };
    
    let episodeUrl;
    if (useSlugUrl && episode.slug) {
      // Use slug-based URL
      episodeUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${episode.slug}`;
    } else {
      // Fallback to legacy URL
      episodeUrl = `/podcast/${id}/episode/${episode.id}`;
    }
    
    return {
      ...episodeBase,
      onClick: () => navigate(episodeUrl)
    };
  });

  // Filter episodes that have been published
  const publishedEpisodes = filterPublishedEpisodes<EpisodeWithClick>(transformedEpisodes);
  
  console.log('Transformed episodes:', transformedEpisodes);
  console.log('Published episodes:', publishedEpisodes);

  // Ensure platforms is an array before passing it to PodcastPlatforms
  const platforms = Array.isArray(podcast.platforms) ? podcast.platforms : [];

  return (
    <div className="min-h-screen bg-gray-50 pt-12 px-8 pb-8">
      <div className="mb-12">
        <PodcastHeader
          podcast={podcast}
          podcastId={id}
          publisherSlug={publisherSlug}
          podcastSlug={podcastSlug}
          isOwner={true}
          onEdit={() => navigate(`/dashboard/podcast/${id}/edit`)}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />
      </div>

      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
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
      <PodcastPlatforms platforms={platforms} />

      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
        {publishedEpisodes.length > 0 ? (
          <EpisodeList
            episodes={publishedEpisodes}
            podcastId={id}
            publisherSlug={publisherSlug}
            podcastSlug={podcastSlug}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={onSort}
          />
        ) : (
          <p className="text-gray-500">No published episodes yet.</p>
        )}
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
