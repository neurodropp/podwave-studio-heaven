
import React from "react";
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
  // Add other properties as needed
}

interface PublicEpisodeListProps {
  episodes: Episode[];
}

export const PublicEpisodeList: React.FC<PublicEpisodeListProps> = ({ episodes }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Episodes ({episodes.length})</h2>
      {episodes.map((episode) => (
        <div key={episode.id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xl font-medium mb-2">{episode.title}</h3>
          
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
