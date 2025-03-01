
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { PodcastHeader } from "@/components/podcast/PodcastHeader";
import { PodcastMainContent } from "@/components/podcast/PodcastMainContent";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";
import { PodcastPlatforms } from "@/components/podcast/PodcastPlatforms";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { useNavigate } from "react-router-dom";
import { filterPublishedEpisodes } from "@/utils/dateFilters";
import { Episode } from "@/types/podcast";

interface PodcastDetailsContentProps {
  podcast: any;
  id: string;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
  handleDelete: () => void;
  sortField: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime';
  sortDirection: 'asc' | 'desc';
  onSort: (field: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime') => void;
}

export const PodcastDetailsContent = ({
  podcast,
  id,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  handleDelete,
  sortField,
  sortDirection,
  onSort
}: PodcastDetailsContentProps) => {
  const navigate = useNavigate();

  // Define a complete type with all required fields for episodes
  interface TransformedEpisode {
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
    description: string;
    explicit: string;
    host?: string;
    editor?: string;
    producer?: string;
    guest?: string;
    scriptwriter?: string;
    sound_designer?: string;
    sound_engineer?: string;
    season?: number;
    imageUrl?: string;
    author?: string;
    publisherName?: string;
    keywords: string;
    audioFile: null;
    fileSize: number;
    created_at?: string;
    updated_at?: string;
    onClick: () => void;
  }

  const transformedEpisodes: TransformedEpisode[] = podcast.episodes?.map((episode: any) => ({
    id: episode.id,
    title: episode.title,
    episodeNumber: episode.episode_number,
    duration: episode.duration,
    listens: episode.view_count || 0,
    downloads: episode.downloads || 0,
    listeningTime: episode.duration || 0,
    publishDate: episode.publish_date,
    publish_date: episode.publish_date,
    podcastId: episode.podcast_id,
    type: episode.type || 'full',
    description: episode.description || '',
    explicit: episode.explicit ? 'true' : 'false',
    host: episode.host,
    editor: episode.editor,
    producer: episode.producer,
    guest: episode.guest,
    scriptwriter: episode.scriptwriter,
    sound_designer: episode.sound_designer,
    sound_engineer: episode.sound_engineer,
    season: episode.season_number,
    imageUrl: episode.image_url,
    author: episode.author,
    publisherName: episode.publisher_name,
    keywords: '',
    audioFile: null,
    fileSize: 0,
    created_at: episode.created_at,
    updated_at: episode.updated_at,
    onClick: () => navigate(`/podcast/${id}/episode/${episode.id}`)
  })) || [];

  // Create an array that matches the expected Episode interface from EpisodeList
  const publishedEpisodes = filterPublishedEpisodes(transformedEpisodes).map(episode => ({
    id: episode.id,
    title: episode.title,
    episodeNumber: episode.episodeNumber,
    duration: episode.duration,
    listens: episode.listens,
    downloads: episode.downloads,
    listeningTime: episode.listeningTime,
    publishDate: episode.publishDate,
    podcastId: episode.podcastId,
    onClick: episode.onClick
  }));

  return (
    <div className="min-h-screen bg-gray-50 pt-12 px-8 pb-8">
      <div className="mb-12">
        <PodcastHeader
          title={podcast.title}
          podcastId={id}
          onBack={() => navigate('/dashboard')}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />
      </div>

      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        <div>
          <img
            src={podcast.coverImage}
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
      <PodcastPlatforms platforms={podcast.platforms || []} />

      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
        <EpisodeList
          episodes={publishedEpisodes}
          podcastId={id}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={onSort}
        />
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
