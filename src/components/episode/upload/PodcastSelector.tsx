
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { PodcastOption } from "@/hooks/useEpisodeUpload";

interface PodcastSelectorProps {
  podcasts: PodcastOption[];
  onPodcastSelect: (podcastId: string) => void;
}

export function PodcastSelector({ podcasts, onPodcastSelect }: PodcastSelectorProps) {
  const [selectedPodcastId, setSelectedPodcastId] = useState<string>(podcasts[0]?.id || "");

  if (podcasts.length === 0) {
    return (
      <div className="bg-yellow-50 p-4 rounded-md mb-4">
        <p className="text-yellow-800 text-sm">
          No podcasts found. Please create a podcast first.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-yellow-50 p-4 rounded-md mb-4">
      <p className="text-yellow-800 text-sm mb-2">
        We detected podcast information in your file, but it doesn't match any of your podcasts.
        Please select which podcast this episode belongs to:
      </p>
      <RadioGroup 
        value={selectedPodcastId} 
        onValueChange={setSelectedPodcastId}
        className="space-y-2"
      >
        {podcasts.map((podcast) => (
          <div key={podcast.id} className="flex items-center space-x-2">
            <RadioGroupItem value={podcast.id} id={`podcast-${podcast.id}`} />
            <Label htmlFor={`podcast-${podcast.id}`}>{podcast.title}</Label>
          </div>
        ))}
      </RadioGroup>
      <Button 
        size="sm" 
        className="mt-2"
        onClick={() => onPodcastSelect(selectedPodcastId)}
      >
        Select Podcast
      </Button>
    </div>
  );
}
