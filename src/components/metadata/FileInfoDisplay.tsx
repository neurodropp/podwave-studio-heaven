
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileAudio } from "lucide-react";

interface FileInfoDisplayProps {
  audioFile: File;
  metadata: Record<string, any>;
}

export function FileInfoDisplay({ audioFile, metadata }: FileInfoDisplayProps) {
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
  );
}
