
import React from 'react';

interface TechnicalInfoDisplayProps {
  metadata: Record<string, any>;
}

export function TechnicalInfoDisplay({ metadata }: TechnicalInfoDisplayProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">Technical Details</h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <span className="font-medium">Format:</span>
        <span>{metadata.fileType || 'Unknown'}</span>
        
        <span className="font-medium">File Size:</span>
        <span>{metadata.fileSize ? (metadata.fileSize / (1024 * 1024)).toFixed(2) + ' MB' : 'Unknown'}</span>
        
        <span className="font-medium">Duration:</span>
        <span>{metadata.duration ? Math.floor(metadata.duration / 60) + ':' + String(metadata.duration % 60).padStart(2, '0') : 'Unknown'}</span>
        
        <span className="font-medium">Bit Rate:</span>
        <span>{metadata.audioBitrate ? metadata.audioBitrate + ' kbps' : 'Unknown'}</span>
        
        <span className="font-medium">Sample Rate:</span>
        <span>{metadata.sampleRate ? (metadata.sampleRate / 1000).toFixed(1) + ' kHz' : 'Unknown'}</span>
        
        <span className="font-medium">Channels:</span>
        <span>{metadata.channelMode || 'Unknown'}</span>
        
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
