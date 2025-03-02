
import React from 'react';
import { Music } from "lucide-react";

interface ID3TagsDisplayProps {
  metadata: Record<string, any>;
}

export function ID3TagsDisplay({ metadata }: ID3TagsDisplayProps) {
  // Check if we have any metadata at all
  const hasAnyMetadata = metadata && Object.keys(metadata).length > 0;
  
  if (!hasAnyMetadata) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Music className="h-12 w-12 mx-auto text-gray-300 mb-2" />
        <p>No metadata found in this file</p>
      </div>
    );
  }
  
  // Format duration to mm:ss
  const formatDuration = (seconds?: number) => {
    if (!seconds && seconds !== 0) return 'Unknown';
    const mins = Math.floor(seconds / 60);
    const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Format file size to MB
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };
  
  // Format date
  const formatDate = (date: any) => {
    if (!date) return 'Unknown';
    
    if (date instanceof Date) {
      return date.toLocaleString();
    }
    
    return String(date);
  };
  
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Music className="h-5 w-5 text-blue-500" />
        Audio Metadata
      </h3>
      
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {/* File Information */}
        <span className="font-medium">File Name:</span>
        <span>{metadata.fileName || 'Unknown'}</span>
        
        <span className="font-medium">File Size:</span>
        <span>{formatFileSize(metadata.fileSize)}</span>
        
        <span className="font-medium">File Type:</span>
        <span>{metadata.fileType || 'Unknown'}</span>
        
        <span className="font-medium">File Extension:</span>
        <span>{metadata.fileExtension || metadata.fileTypeExtension || 'Unknown'}</span>
        
        {/* Technical Information */}
        <span className="font-medium">Audio Bitrate:</span>
        <span>{metadata.audioBitrate ? `${metadata.audioBitrate} kbps` : 'Unknown'}</span>
        
        <span className="font-medium">Sample Rate:</span>
        <span>{metadata.sampleRate ? `${metadata.sampleRate / 1000} kHz` : 'Unknown'}</span>
        
        <span className="font-medium">Channel Mode:</span>
        <span>{metadata.channelMode || 'Unknown'}</span>
        
        <span className="font-medium">Duration:</span>
        <span>{formatDuration(metadata.duration)}</span>
        
        <span className="font-medium">Encoding Mode:</span>
        <span>{metadata.encodingMode || 'Unknown'}</span>
        
        {/* ID3 Tag Information */}
        <span className="font-medium">Title:</span>
        <span>{metadata.title || 'Unknown'}</span>
        
        <span className="font-medium">Artist:</span>
        <span>{metadata.artist || 'Unknown'}</span>
        
        <span className="font-medium">Album:</span>
        <span>{metadata.album || 'Unknown'}</span>
        
        <span className="font-medium">Year:</span>
        <span>{metadata.year || 'Unknown'}</span>
        
        <span className="font-medium">Track Number:</span>
        <span>
          {metadata.trackNumber ? 
            (metadata.totalTracks ? `${metadata.trackNumber}/${metadata.totalTracks}` : metadata.trackNumber) 
            : 'Unknown'}
        </span>
        
        <span className="font-medium">Genre:</span>
        <span>{metadata.genre || 'Unknown'}</span>
        
        <span className="font-medium">Rights/Copyright:</span>
        <span>{metadata.rights || metadata.copyright || 'Unknown'}</span>
        
        {/* Date Information */}
        <span className="font-medium">Creation Date:</span>
        <span>{formatDate(metadata.createDate)}</span>
        
        <span className="font-medium">Modified Date:</span>
        <span>{formatDate(metadata.modifyDate)}</span>
        
        {/* Time Information - if available */}
        {metadata.time && (
          <>
            <span className="font-medium">Time:</span>
            <span>{metadata.time}</span>
          </>
        )}
        
        {/* Date (specific date, not just year) - if available */}
        {metadata.date && (
          <>
            <span className="font-medium">Date:</span>
            <span>{formatDate(metadata.date)}</span>
          </>
        )}

        {/* MIME Types */}
        <span className="font-medium">MIME Types:</span>
        <span className="break-words">
          {metadata.mimeTypes ? metadata.mimeTypes.join(', ') : (metadata.fileType || 'Unknown')}
        </span>

        {/* Extraction method information */}
        <span className="font-medium">Extraction Method:</span>
        <span>{metadata.extractionMethod || 'Unknown'}</span>

        {metadata.id3Version && (
          <>
            <span className="font-medium">ID3 Version:</span>
            <span>{metadata.id3Version}</span>
          </>
        )}
      </div>
      
      {/* Display native ID3 tags if available */}
      {metadata.id3v2Tags && Object.keys(metadata.id3v2Tags).length > 0 && (
        <div className="mt-6">
          <h4 className="text-md font-semibold mb-2">Raw ID3 Tags</h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {Object.entries(metadata.id3v2Tags).map(([key, value]) => (
              <React.Fragment key={key}>
                <span className="font-medium">{key}:</span>
                <span>
                  {typeof value === 'object' 
                    ? 'Complex data (see raw view)' 
                    : String(value)}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
