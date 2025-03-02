
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileAudio, Loader2 } from "lucide-react";

interface FileUploadSectionProps {
  isLoading: boolean;
  error: string | null;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function FileUploadSection({ isLoading, error, onFileSelect }: FileUploadSectionProps) {
  return (
    <div className="space-y-4">
      <label 
        className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors"
        htmlFor="file-upload"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-10 w-10 text-gray-400 animate-spin" />
            <p className="mt-2 text-sm text-gray-500">Processing audio file...</p>
          </>
        ) : (
          <>
            <FileAudio className="h-10 w-10 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-400">MP3, WAV, M4A (max 200MB)</p>
          </>
        )}
      </label>
      <Input
        id="file-upload"
        type="file"
        accept=".mp3,.wav,.m4a,.aac"
        className="hidden"
        onChange={onFileSelect}
      />
      {error && (
        <div className="p-4 text-sm text-red-500 bg-red-50 rounded-md">
          {error}
        </div>
      )}
    </div>
  );
}
