
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { PodcastOption } from "@/hooks/useEpisodeUpload";

interface PodcastSelectorProps {
  podcasts: PodcastOption[];
  onPodcastSelect: (podcastId: string) => void;
}

export function PodcastSelector({ podcasts, onPodcastSelect }: PodcastSelectorProps) {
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
      <RadioGroup defaultValue={podcasts[0]?.id} className="space-y-2">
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
        onClick={() => onPodcastSelect(
          (document.querySelector('input[name="radix-:r0:"]:checked') as HTMLInputElement)?.value || podcasts[0]?.id
        )}
      >
        Select Podcast
      </Button>
    </div>
  );
}
