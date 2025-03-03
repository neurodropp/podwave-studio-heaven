
import React from 'react';
import { Info } from 'lucide-react';
import { formatDuration, formatFileSize, formatSampleRate, getChannelMode } from '@/utils/metadataFormatters';

interface TechnicalInfoDisplayProps {
  metadata: Record<string, any>;
}

export function TechnicalInfoDisplay({ metadata }: TechnicalInfoDisplayProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Info className="h-5 w-5 text-blue-500" />
        Technical Details
      </h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <span className="font-medium">Format:</span>
        <span>{metadata.fileType || 'Unknown'}</span>
        
        <span className="font-medium">File Size:</span>
        <span>{formatFileSize(metadata.fileSize)}</span>
        
        <span className="font-medium">Duration:</span>
        <span>{formatDuration(metadata.duration)}</span>
        
        <span className="font-medium">Bit Rate:</span>
        <span>{metadata.audioBitrate ? metadata.audioBitrate + ' kbps' : 'Unknown'}</span>
        
        <span className="font-medium">Sample Rate:</span>
        <span>{formatSampleRate(metadata.sampleRate)}</span>
        
        <span className="font-medium">Channels:</span>
        <span>{metadata.channelMode || getChannelMode(metadata.numberOfChannels)}</span>
        
        <span className="font-medium">Encoding Mode:</span>
        <span>{metadata.encodingMode || 'Unknown'}</span>
        
        <span className="font-medium">MIME Types:</span>
        <span className="break-words">
          {metadata.mimeTypes ? metadata.mimeTypes.join(', ') : (metadata.fileType || 'Unknown')}
        </span>
      </div>
    </div>
  );
}
