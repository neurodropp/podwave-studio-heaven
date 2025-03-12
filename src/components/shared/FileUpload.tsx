
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Image, Trash2, Upload, Loader2 } from "lucide-react";
import { useFileUpload, FileUploadType } from "@/hooks/useFileUpload";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  publisherSlug: string;
  fileType: FileUploadType;
  currentUrl: string | null;
  podcastSlug?: string;
  episodeSlug?: string;
  onFileChange: (url: string | null, filePath?: string) => void;
  className?: string;
  previewSize?: 'sm' | 'md' | 'lg';
  accept?: string;
}

export function FileUpload({
  publisherSlug,
  fileType,
  currentUrl,
  podcastSlug,
  episodeSlug,
  onFileChange,
  className,
  previewSize = 'md',
  accept = "image/*"
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filePath, setFilePath] = useState<string | null>(null);
  
  const { uploadFile, deleteFile, isUploading } = useFileUpload({
    publisherSlug,
    fileType,
    podcastSlug,
    episodeSlug,
    onSuccess: (url, path) => {
      onFileChange(url);
      setFilePath(path);
    }
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const handleDelete = async () => {
    if (filePath) {
      const success = await deleteFile(filePath);
      if (success) {
        onFileChange(null);
        setFilePath(null);
      }
    } else if (currentUrl) {
      // If we don't have the file path but have a URL, just update state
      // This is for backward compatibility with existing files
      onFileChange(null);
    }
  };

  const sizeClasses = {
    sm: "h-20 w-20",
    md: "h-32 w-32",
    lg: "h-48 w-48"
  };

  const isAudio = fileType === 'episode-audio';
  const acceptType = isAudio ? "audio/*" : accept;
  const IconComponent = isAudio ? Upload : Image;

  return (
    <div className={cn("flex items-start gap-4", className)}>
      {isAudio ? (
        <div className={cn("flex items-center justify-center rounded-lg border bg-gray-100", sizeClasses[previewSize])}>
          {currentUrl ? (
            <audio src={currentUrl} controls className="w-full h-full" />
          ) : (
            <IconComponent className="h-8 w-8 text-gray-400" />
          )}
        </div>
      ) : (
        <div className={cn("overflow-hidden rounded-lg border bg-gray-100", sizeClasses[previewSize])}>
          {currentUrl ? (
            <img
              src={currentUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <IconComponent className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
      )}
      
      <div className="flex flex-col gap-2">
        <input
          type="file"
          ref={fileInputRef}
          accept={acceptType}
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2"
          disabled={isUploading}
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <IconComponent className="h-4 w-4" />
          )}
          {isAudio ? "Upload Audio" : "Add Image"}
        </Button>
        
        {currentUrl && (
          <Button
            type="button"
            variant="outline"
            onClick={handleDelete}
            className="flex items-center gap-2 text-destructive hover:text-destructive"
            disabled={isUploading}
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
