
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileAudio } from "lucide-react";
import { formatDuration, formatFileSize, getChannelMode, formatSampleRate } from '@/utils/metadataFormatters';

interface FileInfoDisplayProps {
  audioFile: File;
  metadata: Record<string, any>;
}

export function FileInfoDisplay({ audioFile, metadata }: FileInfoDisplayProps) {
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
          
          <div className="space-y-1">
            <div className="text-sm text-gray-500">Sample Rate</div>
            <div className="font-medium">{formatSampleRate(metadata.sampleRate)}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-gray-500">Channels</div>
            <div className="font-medium">{getChannelMode(metadata.numberOfChannels)}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
