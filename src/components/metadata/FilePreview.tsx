
import React from 'react';
import { FileAudio } from "lucide-react";

interface FilePreviewProps {
  file: File;
}

export function FilePreview({ file }: FilePreviewProps) {
  // Format file extension properly
  const getFileExtension = () => {
    const extension = file.name.split('.').pop()?.toUpperCase() || '';
    
    // Handle special cases for audio files
    if (file.type === 'audio/mpeg') return 'MP3';
    if (file.type === 'audio/wav' || file.type === 'audio/wave') return 'WAV';
    if (file.type === 'audio/x-m4a' || file.type === 'audio/mp4') return 'M4A';
    if (file.type === 'audio/aac') return 'AAC';
    if (file.type === 'audio/ogg') return 'OGG';
    if (file.type === 'audio/flac') return 'FLAC';
    
    return extension;
  };
  
  // Format file size with appropriate units
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
      <FileAudio className="h-10 w-10 text-gray-500" />
      <div className="flex-grow">
        <p className="font-medium truncate">{file.name}</p>
        <p className="text-sm text-gray-500">
          {formatFileSize(file.size)} • {getFileExtension()}
        </p>
      </div>
    </div>
  );
}
