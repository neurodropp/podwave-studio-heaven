
import { Button } from "@/components/ui/button";
import { Info, Trash2 } from "lucide-react";
import { formatFileSize } from "@/lib/utils";
import { formatDuration } from "@/utils/dateFilters";
import { PodcastOption } from "@/hooks/useEpisodeUpload";

interface MetadataDisplayProps {
  audioFile: File;
  duration?: number;
  fileSize?: number;
  metadataMessage: string | null;
  onDeleteFile: () => void;
  showPodcastSelector: boolean;
  onPodcastSelect: (podcastId: string) => void;
  podcasts: PodcastOption[];
}

export function MetadataDisplay({
  audioFile,
  duration,
  fileSize,
  metadataMessage,
  onDeleteFile,
}: MetadataDisplayProps) {
  return (
    <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-medium text-gray-900">{audioFile.name}</h4>
          <div className="flex gap-2 text-sm text-gray-500 mt-1">
            {fileSize && <span>{formatFileSize(fileSize)}</span>}
            {duration && <span>• {formatDuration(duration)}</span>}
            <span>• {audioFile.type.split('/')[1].toUpperCase()}</span>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onDeleteFile}
          className="text-gray-500 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      {metadataMessage && (
        <div className="mt-3 text-sm bg-blue-50 p-2 rounded flex items-start">
          <Info className="h-4 w-4 text-blue-500 mr-1 mt-0.5 flex-shrink-0" />
          <span className="text-blue-700">{metadataMessage}</span>
        </div>
      )}
    </div>
  );
}
