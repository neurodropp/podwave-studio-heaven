
import { Button } from "@/components/ui/button";
import { Info, Trash2 } from "lucide-react";
import { formatFileSize } from "@/lib/utils";
import { formatDuration } from "@/utils/dateFilters";

interface MetadataDisplayProps {
  audioFile: File;
  duration?: number;
  fileSize?: number;
  metadataMessage: string | null;
  onDeleteFile: () => void;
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
        <div className="mt-3 text-sm bg-blue-50 p-3 rounded-md flex items-start">
          <Info className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
          <div className="text-blue-700">
            {metadataMessage.includes('|') ? (
              <div>
                <p className="font-medium mb-1">Metadata extracted:</p>
                <ul className="list-disc list-inside pl-1 space-y-0.5">
                  {metadataMessage.replace('Metadata extracted: ', '').split(' | ').map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <span>{metadataMessage}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
