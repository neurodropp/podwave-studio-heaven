
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PlaybackRateSettingsProps {
  playbackRate: number;
  onPlaybackRateChange: (rate: number) => void;
}

export const PlaybackRateSettings = ({
  playbackRate,
  onPlaybackRateChange,
}: PlaybackRateSettingsProps) => {
  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {playbackRates.map((rate) => (
          <DropdownMenuItem
            key={rate}
            onClick={() => onPlaybackRateChange(rate)}
          >
            {rate}x {rate === playbackRate && "✓"}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
