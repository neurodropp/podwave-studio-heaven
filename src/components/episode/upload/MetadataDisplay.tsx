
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
  extendedMetadata?: Record<string, any>;
}

export function MetadataDisplay({
  audioFile,
  duration,
  fileSize,
  metadataMessage,
  onDeleteFile,
  extendedMetadata = {}
}: MetadataDisplayProps) {
  return (
    <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-medium text-gray-900">{audioFile.name}</h4>
          <div className="flex flex-wrap gap-2 text-sm text-gray-500 mt-1">
            {fileSize && <span>{formatFileSize(fileSize)}</span>}
            {duration && <span>• {formatDuration(duration)}</span>}
            <span>• {audioFile.type.split('/')[1].toUpperCase()}</span>
            {extendedMetadata.audioBitrate && (
              <span>• {extendedMetadata.audioBitrate} kbps</span>
            )}
            {extendedMetadata.sampleRate && (
              <span>• {(extendedMetadata.sampleRate / 1000).toFixed(1)}kHz</span>
            )}
            {extendedMetadata.channelMode && (
              <span>• {extendedMetadata.channelMode}</span>
            )}
            {extendedMetadata.encodingMode && (
              <span>• {extendedMetadata.encodingMode}</span>
            )}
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
      
      {/* Show detailed technical metadata if available */}
      {Object.keys(extendedMetadata).length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600 border-t border-gray-200 pt-3">
          {extendedMetadata.createDate && (
            <>
              <span className="font-medium">Created:</span>
              <span>{new Date(extendedMetadata.createDate).toLocaleString()}</span>
            </>
          )}
          {extendedMetadata.modifyDate && (
            <>
              <span className="font-medium">Modified:</span>
              <span>{new Date(extendedMetadata.modifyDate).toLocaleString()}</span>
            </>
          )}
          {extendedMetadata.year && (
            <>
              <span className="font-medium">Year:</span>
              <span>{extendedMetadata.year}</span>
            </>
          )}
          {extendedMetadata.rights && (
            <>
              <span className="font-medium">Copyright:</span>
              <span>{extendedMetadata.rights}</span>
            </>
          )}
          {extendedMetadata.publisher && (
            <>
              <span className="font-medium">Publisher:</span>
              <span>{extendedMetadata.publisher}</span>
            </>
          )}
          {extendedMetadata.encodedBy && (
            <>
              <span className="font-medium">Encoded by:</span>
              <span>{extendedMetadata.encodedBy}</span>
            </>
          )}
          {extendedMetadata.encoderSettings && (
            <>
              <span className="font-medium">Encoder:</span>
              <span>{extendedMetadata.encoderSettings}</span>
            </>
          )}
          {extendedMetadata.bpm && (
            <>
              <span className="font-medium">BPM:</span>
              <span>{extendedMetadata.bpm}</span>
            </>
          )}
          {extendedMetadata.genre && (
            <>
              <span className="font-medium">Genre:</span>
              <span>{extendedMetadata.genre}</span>
            </>
          )}
          {extendedMetadata.composer && (
            <>
              <span className="font-medium">Composer:</span>
              <span>{extendedMetadata.composer}</span>
            </>
          )}
          {extendedMetadata.comment && (
            <>
              <span className="font-medium">Comment:</span>
              <span>{extendedMetadata.comment}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
