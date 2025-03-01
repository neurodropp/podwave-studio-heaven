
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface MetadataDisplayProps {
  audioFile: File;
  duration?: number;
  fileSize?: number;
  metadataMessage: string | null;
  onDeleteFile: () => void;
  showPodcastSelector: boolean;
  onPodcastSelect: (podcastId: string) => void;
  podcasts: {
    id: string;
    title: string;
    publisher_name?: string;
  }[];
}

export function MetadataDisplay({
  audioFile,
  duration,
  fileSize,
  metadataMessage,
  onDeleteFile,
  showPodcastSelector,
  onPodcastSelect,
  podcasts
}: MetadataDisplayProps) {
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium">File Information</p>
          <p className="text-sm text-gray-500">Name: {audioFile.name}</p>
          {duration && (
            <p className="text-sm text-gray-500">
              Duration: {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
            </p>
          )}
          {fileSize && (
            <p className="text-sm text-gray-500">Size: {formatBytes(fileSize)}</p>
          )}
          {metadataMessage && (
            <p className="text-sm text-emerald-600">{metadataMessage}</p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onDeleteFile}
          className="h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {showPodcastSelector && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm font-medium mb-2">Select Podcast</p>
          <p className="text-xs text-gray-500 mb-2">
            The podcast name from the audio file metadata couldn't be matched.
            Please select the correct podcast:
          </p>
          
          <select 
            className="w-full h-10 px-3 py-2 text-sm rounded-md border border-input bg-background"
            onChange={(e) => onPodcastSelect(e.target.value)}
          >
            <option value="">Select a podcast</option>
            {podcasts.map((podcast) => (
              <option key={podcast.id} value={podcast.id}>
                {podcast.title} {podcast.publisher_name ? `(${podcast.publisher_name})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
