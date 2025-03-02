
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileAudio, Music, User, Album } from "lucide-react";

interface MetadataDisplayProps {
  audioFile: File;
  metadata: Record<string, any>;
}

export function MetadataDisplay({ audioFile, metadata }: MetadataDisplayProps) {
  // Format duration to mm:ss
  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'Unknown';
    const mins = Math.floor(seconds / 60);
    const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Format file size to MB
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Music className="h-5 w-5 text-blue-500" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Title</div>
              <div className="font-medium">{metadata.title || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Artist</div>
              <div className="font-medium">{metadata.artist || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Album</div>
              <div className="font-medium">{metadata.album || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Year</div>
              <div className="font-medium">{metadata.year || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Genre</div>
              <div className="font-medium">{metadata.genre || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Track</div>
              <div className="font-medium">
                {metadata.trackNumber ? 
                  (metadata.totalTracks ? `${metadata.trackNumber}/${metadata.totalTracks}` : metadata.trackNumber) 
                  : 'Unknown'}
              </div>
            </div>
          </div>
          
          {metadata.lyrics && (
            <div className="mt-4 space-y-1">
              <div className="text-sm text-gray-500">Lyrics</div>
              <div className="whitespace-pre-wrap bg-gray-50 p-3 rounded-md text-sm mt-1 max-h-40 overflow-y-auto">
                {metadata.lyrics}
              </div>
            </div>
          )}
          
          {metadata.comment && (
            <div className="mt-4 space-y-1">
              <div className="text-sm text-gray-500">Comment</div>
              <div className="whitespace-pre-wrap bg-gray-50 p-3 rounded-md text-sm mt-1">
                {metadata.comment}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileAudio className="h-5 w-5 text-blue-500" />
            File Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">File Name</div>
              <div className="font-medium">{audioFile.name}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">File Size</div>
              <div className="font-medium">{formatFileSize(audioFile.size)}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Duration</div>
              <div className="font-medium">{formatDuration(metadata.duration)}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Format</div>
              <div className="font-medium">{audioFile.type.split('/')[1]?.toUpperCase() || 'Unknown'}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {metadata.composer || metadata.copyright || metadata.publisher ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-blue-500" />
              Additional Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {metadata.composer && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Composer</div>
                  <div className="font-medium">{metadata.composer}</div>
                </div>
              )}
              
              {metadata.publisher && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Publisher</div>
                  <div className="font-medium">{metadata.publisher}</div>
                </div>
              )}
              
              {metadata.copyright && (
                <div className="space-y-1 col-span-2">
                  <div className="text-sm text-gray-500">Copyright</div>
                  <div className="font-medium">{metadata.copyright}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
