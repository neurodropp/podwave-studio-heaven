
import React from 'react';
import { FileAudio } from "lucide-react";

interface FilePreviewProps {
  file: File;
}

export function FilePreview({ file }: FilePreviewProps) {
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
      <FileAudio className="h-10 w-10 text-gray-500" />
      <div>
        <p className="font-medium">{file.name}</p>
        <p className="text-sm text-gray-500">
          {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type.split('/')[1].toUpperCase()}
        </p>
      </div>
    </div>
  );
}
