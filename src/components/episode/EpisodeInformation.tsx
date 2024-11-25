import { Card, CardContent } from "@/components/ui/card";
import { formatListeningTime } from "@/lib/utils";

interface EpisodeInformationProps {
  episode: {
    title: string;
    description: string;
    imageUrl?: string;
    coverImage?: string;
    author?: string;
    publisherName?: string;
    type: string;
    season?: number;
    episodeNumber: number;
    duration: number;
    publishDate: string;
  };
}

export const EpisodeInformation = ({ episode }: EpisodeInformationProps) => {
  const displayImage = episode.imageUrl || episode.coverImage;
  
  return (
    <div className="grid gap-8 md:grid-cols-[300px_1fr]">
      <div className="space-y-4">
        {displayImage && (
          <img
            src={displayImage}
            alt={episode.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            {episode.author && <span>Author: {episode.author}</span>}
            {episode.publisherName && <span>Publisher: {episode.publisherName}</span>}
            <span>Type: {episode.type}</span>
            {episode.season && <span>Season {episode.season}</span>}
            <span>Episode {episode.episodeNumber}</span>
            <span>Duration: {formatListeningTime(episode.duration)}</span>
            <span>Published: {new Date(episode.publishDate).toLocaleDateString()}</span>
          </div>
        </div>

        <p className="text-gray-700">{episode.description}</p>
      </div>
    </div>
  );
};