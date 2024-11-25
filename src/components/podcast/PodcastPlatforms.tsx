import { IconGrid } from "@/components/common/IconGrid";

interface Platform {
  name: string;
  icon: string;
}

interface PodcastPlatformsProps {
  platforms: Platform[];
}

export const PodcastPlatforms = ({ platforms }: PodcastPlatformsProps) => {
  if (!platforms?.length) return null;

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold mb-4">Available On</h2>
      <IconGrid
        items={platforms}
        imageKey="icon"
        titleKey="name"
        onItemClick={(id) => window.open(id, '_blank')}
      />
    </div>
  );
};