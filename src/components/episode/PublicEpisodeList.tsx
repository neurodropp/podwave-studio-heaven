
import React from "react";
import { Link } from "react-router-dom";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { trackPlaybackStart, trackPlaybackProgress, trackPlaybackEnd } from "@/utils/podcastAnalyticsUtils";
import { formatDuration } from "@/utils/dateFilters";

interface Episode {
  id: string;
  title: string;
  description: string;
  audio_url: string;
  publish_date: string;
  duration: number;
  slug: string;
  // Add other properties as needed
}

interface PublicEpisodeListProps {
  episodes: Episode[];
  publisherSlug?: string;
  podcastSlug?: string;
}

export const PublicEpisodeList: React.FC<PublicEpisodeListProps> = ({ 
  episodes, 
  publisherSlug, 
  podcastSlug 
}) => {
  const getEpisodeUrl = (episode: Episode) => {
    // Use slug-based URL if all slugs are available
    if (publisherSlug && podcastSlug && episode.slug) {
      return `/${publisherSlug}/${podcastSlug}/${episode.slug}`;
    }
    // Fallback to legacy URL
    return `/p/episode/${episode.id}`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Episodes ({episodes.length})</h2>
      {episodes.map((episode) => (
        <div key={episode.id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <Link to={getEpisodeUrl(episode)}>
            <h3 className="text-xl font-medium mb-2">{episode.title}</h3>
          </Link>
          
          <div className="text-sm text-gray-500 mb-2">
            {new Date(episode.publish_date).toLocaleDateString()} • {formatDuration(episode.duration)}
          </div>
          
          <p className="text-gray-600 mb-4">{episode.description}</p>
          
          <AudioPlayer 
            audioUrl={episode.audio_url} 
            episodeId={episode.id}
            onPlaybackStart={() => trackPlaybackStart(episode.id)}
            onPlaybackProgress={(position, duration) => 
              trackPlaybackProgress(episode.id, position, duration)
            }
            onPlaybackEnd={(position, duration) => 
              trackPlaybackEnd(episode.id, position, duration)
            }
          />
        </div>
      ))}
    </div>
  );
};
