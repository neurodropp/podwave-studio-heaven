
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Album, Clock, FileAudio, Headphones, Info, Music, User } from "lucide-react";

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
          </div>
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
              <div className="font-medium">{metadata.fileName}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">File Size</div>
              <div className="font-medium">{formatFileSize(metadata.fileSize)}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Duration</div>
              <div className="font-medium">{formatDuration(metadata.duration)}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Format</div>
              <div className="font-medium">{metadata.fileType?.split('/')[1]?.toUpperCase() || 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Bit Rate</div>
              <div className="font-medium">{metadata.audioBitrate ? `${metadata.audioBitrate} kbps` : 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Sample Rate</div>
              <div className="font-medium">{metadata.sampleRate ? `${metadata.sampleRate / 1000} kHz` : 'Unknown'}</div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Channel Mode</div>
              <div className="font-medium">{metadata.channelMode || 'Unknown'}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional ID3 Tags */}
      {metadata.subtitle || metadata.contentGroupDescription || metadata.language || 
       metadata.initialKey || metadata.mediaType || metadata.lyrics ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="h-5 w-5 text-blue-500" />
              Additional ID3 Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {metadata.subtitle && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Subtitle</div>
                  <div className="font-medium">{metadata.subtitle}</div>
                </div>
              )}
              
              {metadata.contentGroupDescription && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Content Group</div>
                  <div className="font-medium">{metadata.contentGroupDescription}</div>
                </div>
              )}
              
              {metadata.language && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Language</div>
                  <div className="font-medium">{metadata.language}</div>
                </div>
              )}
              
              {metadata.initialKey && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Initial Key</div>
                  <div className="font-medium">{metadata.initialKey}</div>
                </div>
              )}
              
              {metadata.mediaType && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Media Type</div>
                  <div className="font-medium">{metadata.mediaType}</div>
                </div>
              )}
              
              {metadata.bpm && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">BPM</div>
                  <div className="font-medium">{metadata.bpm}</div>
                </div>
              )}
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
      ) : null}

      {/* Original Media Information */}
      {metadata.originalAlbum || metadata.originalArtist || metadata.originalTitle || metadata.originalFilename ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Album className="h-5 w-5 text-blue-500" />
              Original Media Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {metadata.originalTitle && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Original Title</div>
                  <div className="font-medium">{metadata.originalTitle}</div>
                </div>
              )}
              
              {metadata.originalArtist && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Original Artist</div>
                  <div className="font-medium">{metadata.originalArtist}</div>
                </div>
              )}
              
              {metadata.originalAlbum && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Original Album</div>
                  <div className="font-medium">{metadata.originalAlbum}</div>
                </div>
              )}
              
              {metadata.originalFilename && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Original Filename</div>
                  <div className="font-medium">{metadata.originalFilename}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Rights Information */}
      {metadata.rights && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Copyright Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">{metadata.rights}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
