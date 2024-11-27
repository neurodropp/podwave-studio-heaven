import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { PodcastHeader } from "@/components/podcast/PodcastHeader";
import { PodcastMainContent } from "@/components/podcast/PodcastMainContent";
import { PodcastAnalytics } from "@/components/podcast/PodcastAnalytics";
import { PodcastPlatforms } from "@/components/podcast/PodcastPlatforms";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { PodcastStats } from "@/components/podcast/PodcastStats";
import { PodcastAdditionalInfo } from "@/components/podcast/PodcastAdditionalInfo";
import { useNavigate } from "react-router-dom";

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

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-[300px_1fr_300px]">
        <div>
          <img
            src={podcast.coverImage}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>

        <div className="space-y-8">
          <p className="text-gray-700">{podcast.description}</p>
          <PodcastStats podcast={podcast} />
          <PodcastAnalytics podcast={podcast} />
          <PodcastPlatforms platforms={podcast.platforms || []} />

          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
            <EpisodeList
              episodes={podcast.episodes}
              podcastId={id}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={onSort}
            />
          </div>
        </div>

        <div>
          <PodcastAdditionalInfo
            author={podcast.author}
            category={podcast.category}
            language={podcast.language}
            explicit={podcast.explicit}
            copyright={podcast.copyright}
            website={podcast.website}
          />
        </div>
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