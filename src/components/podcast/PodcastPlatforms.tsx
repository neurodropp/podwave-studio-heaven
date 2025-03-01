
import { IconGrid } from "@/components/common/IconGrid";

interface Platform {
  name: string;
  icon: string;
  url?: string;
}

interface PodcastPlatformsProps {
  platforms: Platform[];
}

export const PodcastPlatforms = ({ platforms }: PodcastPlatformsProps) => {
  // Check if platforms is undefined or empty
  if (!platforms?.length) return null;

  // Make sure each platform has all required fields
  const validPlatforms = platforms.filter(platform => 
    platform && typeof platform === 'object' && platform.name && platform.icon
  );

  if (validPlatforms.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold mb-4">Available On</h2>
      <IconGrid
        items={validPlatforms}
        imageKey="icon"
        titleKey="name"
        onItemClick={(item) => {
          // Use proper type assertion with unknown intermediary
          const platform = item as unknown as Platform;
          if (platform.url) {
            window.open(platform.url, '_blank');
          }
        }}
      />
    </div>
  );
};
