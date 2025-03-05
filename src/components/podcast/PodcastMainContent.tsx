
import { PodcastStats } from "./PodcastStats";
import { PodcastAdditionalInfo } from "./PodcastAdditionalInfo";
import { PodcastTeamInfo } from "./PodcastTeamInfo";

interface PodcastMainContentProps {
  podcast: {
    title: string; // Added title property
    description: string;
    author: string;
    category: string;
    language: string;
    explicit: boolean;
    copyright?: string;
    website?: string;
    totalListens: number;
    totalDownloads: number;
    totalListeningTime: number;
    host?: string;
    editor?: string;
    producer?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
}

export const PodcastMainContent = ({ podcast }: PodcastMainContentProps) => {
  return (
    <div className="space-y-6">
      <p className="text-gray-700">{podcast.description}</p>
      <PodcastStats podcast={podcast} />
      <PodcastAdditionalInfo
        author={podcast.author}
        category={podcast.category}
        language={podcast.language}
        explicit={podcast.explicit}
        copyright={podcast.copyright}
        website={podcast.website}
      />
      <PodcastTeamInfo podcast={podcast} />
    </div>
  );
};
