
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music } from "lucide-react";

interface BasicInfoDisplayProps {
  metadata: Record<string, any>;
}

export function BasicInfoDisplay({ metadata }: BasicInfoDisplayProps) {
  return (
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
  );
}
