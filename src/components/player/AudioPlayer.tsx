
import { UseAudioPlayerProps, useAudioPlayer } from "@/hooks/useAudioPlayer";
import { PlayerControls } from "./PlayerControls";
import { TimeDisplay } from "./TimeDisplay";
import { VolumeControls } from "./VolumeControls";
import { PlaybackRateSettings } from "./PlaybackRateSettings";

export interface AudioPlayerProps extends UseAudioPlayerProps {}

export const AudioPlayer = ({ 
  audioUrl, 
  episodeId, 
  onPlay,
  onPlaybackStart,
  onPlaybackProgress,
  onPlaybackEnd
}: AudioPlayerProps) => {
  const {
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
  } = useAudioPlayer({
    audioUrl,
    episodeId,
    onPlay,
    onPlaybackStart,
    onPlaybackProgress,
    onPlaybackEnd
  });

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

          <PlaybackRateSettings
            playbackRate={playbackRate}
            onPlaybackRateChange={handlePlaybackRateChange}
          />
        </div>
      </div>
    </div>
  );
};
