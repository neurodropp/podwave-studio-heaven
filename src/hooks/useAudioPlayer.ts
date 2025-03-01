import { useState, useRef, useEffect, useCallback } from "react";

export interface UseAudioPlayerProps {
  audioUrl: string;
  episodeId: string;
  onPlaybackStart?: (episodeId: string) => void;
  onPlaybackProgress?: (position: number, duration: number) => void;
  onPlaybackEnd?: (position: number, duration: number) => void;
  onPlay?: () => void;
}

export const useAudioPlayer = ({
  audioUrl,
  episodeId,
  onPlaybackStart,
  onPlaybackProgress,
  onPlaybackEnd,
  onPlay
}: UseAudioPlayerProps) => {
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

  // Handle audio events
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
      
      if (audioRef.current?.currentTime > 0 && onPlaybackEnd) {
        onPlaybackEnd(Math.floor(audioRef.current.currentTime), Math.floor(audioRef.current.duration));
      }
    };
  }, [playbackRate, volume, onPlaybackEnd]);

  // Handle analytics interval
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        if (audioRef.current) {
          const currentPosition = Math.floor(audioRef.current.currentTime);
          
          if (onPlaybackProgress) {
            onPlaybackProgress(currentPosition, duration);
          }
        }
      }, 60000); // Every minute
      
      return () => clearInterval(interval);
    }
  }, [isPlaying, onPlaybackProgress, duration]);

  const togglePlay = useCallback(async () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      if (onPlaybackStart) {
        onPlaybackStart(episodeId);
      }
      
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.play().catch(error => {
        setError("Error playing audio");
        console.error("Error playing audio:", error);
      });
      onPlay?.();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, playbackRate, onPlay, episodeId, onPlaybackStart]);

  const skip = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.currentTime + seconds, duration));
  }, [duration]);

  const handleTimeChange = useCallback((value: number[]) => {
    if (!audioRef.current) return;
    const newTime = value[0];
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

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

  return {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isBuffering,
    isLoading,
    playbackRate,
    error,
    togglePlay,
    skip,
    handleTimeChange,
    adjustVolume,
    handleVolumeChange,
    toggleMute,
    formatTime,
    handlePlaybackRateChange
  };
};
