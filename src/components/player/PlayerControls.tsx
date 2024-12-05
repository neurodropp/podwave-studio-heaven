import { Button } from "@/components/ui/button";
import { Play, Pause, Rewind, Forward, Loader2 } from "lucide-react";

interface PlayerControlsProps {
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  onPlay: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
}

export const PlayerControls = ({
  isPlaying,
  isLoading,
  isBuffering,
  onPlay,
  onSkipForward,
  onSkipBackward,
}: PlayerControlsProps) => {
  return (
    <div className="flex items-center gap-4">
      {isLoading ? (
        <Button variant="ghost" size="icon" className="h-10 w-10" disabled>
          <Loader2 className="h-6 w-6 animate-spin" />
        </Button>
      ) : (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onSkipBackward}
            title="Rewind 10 seconds"
          >
            <Rewind className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onPlay}
            disabled={isLoading}
          >
            {isBuffering ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onSkipForward}
            title="Forward 10 seconds"
          >
            <Forward className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
};