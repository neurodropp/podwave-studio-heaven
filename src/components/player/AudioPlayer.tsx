import { useState, useRef, useEffect, useCallback } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlayerControls } from "./PlayerControls";
import { TimeDisplay } from "./TimeDisplay";
import { VolumeControls } from "./VolumeControls";
import { useAudioAnalytics } from "@/hooks/useAudioAnalytics";

interface AudioPlayerProps {
  audioUrl: string;
  episodeId: string;
  onPlay?: () => void;
  onPlaybackStart?: (episodeId: string) => void;
  onPlaybackProgress?: (position: number, duration: number) => void;
  onPlaybackEnd?: (position: number, duration: number) => void;
}

export const AudioPlayer = ({ 
  audioUrl, 
  episodeId, 
  onPlay,
  onPlaybackStart,
  onPlaybackProgress,
  onPlaybackEnd
}: AudioPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [error, setError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const { 
    startPlaybackSession, 
    recordProgressPoint, 
    updatePlaybackProgress,
    endPlaybackSession,
    hasActiveSession
  } = useAudioAnalytics(episodeId);
  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];
  
  useEffect(() => {
    if (isPlaying && hasActiveSession) {
      const interval = setInterval(() => {
        if (audioRef.current) {
          const currentPosition = Math.floor(audioRef.current.currentTime);
          recordProgressPoint(currentPosition);
          updatePlaybackProgress(currentPosition);
          
          if (onPlaybackProgress) {
            onPlaybackProgress(currentPosition, duration);
          }
        }
      }, 60000); // Every minute
      
      return () => clearInterval(interval);
    }
  }, [isPlaying, hasActiveSession, recordProgressPoint, updatePlaybackProgress, onPlaybackProgress, duration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.playbackRate = playbackRate;
    audio.preload = "metadata";

    const handleTimeUpdate = () => {
      setCurrentTime(Math.floor(audio.currentTime));
    };
    
    const handleLoadedMetadata = () => {
      setDuration(Math.floor(audio.duration));
      setIsLoading(false);
      audio.playbackRate = playbackRate;
    };
    
    const handleEnded = async () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (hasActiveSession) {
        await endPlaybackSession(Math.floor(audio.duration));
      }
      
      if (onPlaybackEnd) {
        onPlaybackEnd(Math.floor(audio.currentTime), Math.floor(audio.duration));
      }
    };

    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);
    const handleError = (e: ErrorEvent) => {
      setError("Error loading audio file");
      setIsLoading(false);
      console.error("Audio error:", e);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('error', handleError);

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowLeft") {
        skip(-10);
      } else if (e.code === "ArrowRight") {
        skip(10);
      } else if (e.code === "ArrowUp") {
        adjustVolume(Math.min(volume + 0.1, 1));
      } else if (e.code === "ArrowDown") {
        adjustVolume(Math.max(volume - 0.1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('error', handleError);
      window.removeEventListener('keydown', handleKeyPress);
      
      if (hasActiveSession && audio.currentTime > 0) {
        endPlaybackSession(Math.floor(audio.currentTime));
        
        if (onPlaybackEnd && audio.currentTime > 0) {
          onPlaybackEnd(Math.floor(audio.currentTime), Math.floor(audio.duration));
        }
      }
    };
  }, [playbackRate, volume, hasActiveSession, endPlaybackSession, onPlaybackEnd]);

  const togglePlay = useCallback(async () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      if (hasActiveSession) {
        await updatePlaybackProgress(Math.floor(audioRef.current.currentTime));
      }
    } else {
      if (!hasActiveSession) {
        await startPlaybackSession();
        
        if (onPlaybackStart) {
          onPlaybackStart(episodeId);
        }
      }
      
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.play().catch(error => {
        setError("Error playing audio");
        console.error("Error playing audio:", error);
      });
      onPlay?.();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, playbackRate, onPlay, hasActiveSession, startPlaybackSession, updatePlaybackProgress, episodeId, onPlaybackStart]);

  const skip = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.currentTime + seconds, duration));
    
    if (hasActiveSession) {
      recordProgressPoint(Math.floor(audioRef.current.currentTime));
    }
  }, [duration, hasActiveSession, recordProgressPoint]);

  const handleTimeChange = useCallback((value: number[]) => {
    if (!audioRef.current) return;
    const newTime = value[0];
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    
    if (hasActiveSession) {
      recordProgressPoint(newTime);
    }
  }, [hasActiveSession, recordProgressPoint]);

  const adjustVolume = useCallback((newVolume: number) => {
    if (!audioRef.current) return;
    audioRef.current.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  }, []);

  const handleVolumeChange = useCallback((value: number[]) => {
    adjustVolume(value[0]);
  }, [adjustVolume]);

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = volume;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const handlePlaybackRateChange = useCallback((rate: number) => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = rate;
    setPlaybackRate(rate);
  }, []);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      <div className="flex items-center gap-4">
        <PlayerControls
          isPlaying={isPlaying}
          isLoading={isLoading}
          isBuffering={isBuffering}
          onPlay={togglePlay}
          onSkipForward={() => skip(10)}
          onSkipBackward={() => skip(-10)}
        />

        <TimeDisplay
          currentTime={currentTime}
          duration={duration}
          onTimeChange={handleTimeChange}
          formatTime={formatTime}
        />

        <div className="flex items-center gap-2">
          <VolumeControls
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={handleVolumeChange}
            onMuteToggle={toggleMute}
          />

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
                  onClick={() => handlePlaybackRateChange(rate)}
                >
                  {rate}x {rate === playbackRate && "✓"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};
