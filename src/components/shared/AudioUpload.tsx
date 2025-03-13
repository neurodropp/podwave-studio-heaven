
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileAudio, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { formatFileSize, formatDuration } from "@/lib/utils";

interface AudioUploadProps {
  value: File | null;
  audioUrl: string | null;
  onChange: (file: File | null, url: string | null, metadata?: any) => void;
  onUploading?: (uploading: boolean) => void;
  bucketName: string;
  maxFileSizeMB?: number;
  acceptedFileTypes?: string;
}

export function AudioUpload({
  value,
  audioUrl,
  onChange,
  onUploading,
  bucketName = 'episodes', // Default to episodes bucket
  maxFileSizeMB = 200,
  acceptedFileTypes = "audio/mpeg,audio/mp3,audio/wav,audio/m4a"
}: AudioUploadProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [extractedMetadata, setExtractedMetadata] = useState<any>(null);

  const handleFileUpload = async (file: File) => {
    // Check file size
    if (file.size > maxFileSizeMB * 1024 * 1024) {
      toast({
        title: "Error",
        description: `File size exceeds ${maxFileSizeMB}MB limit.`,
        variant: "destructive",
      });
      return null;
    }

    try {
      setIsUploading(true);
      if (onUploading) onUploading(true);

      // Extract metadata first
      const metadata = await extractAudioMetadata(file);
      setExtractedMetadata(metadata);

      // Upload the file
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(fileName, file, {
          upsert: true,
          contentType: file.type
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(fileName);

      onChange(file, publicUrl, metadata);
      return { url: publicUrl, metadata };
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload audio file. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsUploading(false);
      if (onUploading) onUploading(false);
    }
  };

  const handleFileDelete = async () => {
    try {
      if (!audioUrl) {
        onChange(null, null);
        return;
      }

      setIsUploading(true);
      if (onUploading) onUploading(true);

      const fileName = audioUrl.split('/').pop();
      if (!fileName) return;

      const { error } = await supabase.storage
        .from(bucketName)
        .remove([fileName]);

      if (error) throw error;

      onChange(null, null);
      setExtractedMetadata(null);
      
      toast({
        title: "Success",
        description: "Audio file deleted successfully",
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete audio file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (onUploading) onUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div 
        className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors"
        onClick={() => !isUploading && !value && fileInputRef.current?.click()}
      >
        {isUploading ? (
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
            <p className="mt-2 text-sm text-gray-500">Processing audio file...</p>
          </div>
        ) : value ? (
          <div className="px-4 py-2 w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FileAudio className="h-8 w-8 text-gray-400 mr-2" />
                <div>
                  <p className="text-sm font-medium text-gray-700 truncate">{value.name}</p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(value.size)} • {extractedMetadata?.duration ? formatDuration(extractedMetadata.duration) : 'Unknown duration'}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFileDelete();
                }}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <FileAudio className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-400">MP3, WAV, M4A (max {maxFileSizeMB}MB)</p>
          </div>
        )}
      </div>

      <Input
        id="audio-upload"
        type="file"
        ref={fileInputRef}
        accept={acceptedFileTypes}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFileUpload(file);
          }
        }}
      />

      {extractedMetadata && value && (
        <div className="bg-gray-50 rounded-md p-3 text-sm">
          <h4 className="font-medium mb-1">Extracted Metadata</h4>
          <div className="grid grid-cols-2 gap-1">
            {extractedMetadata.title && (
              <div>
                <span className="text-gray-500">Title:</span> {extractedMetadata.title}
              </div>
            )}
            {extractedMetadata.artist && (
              <div>
                <span className="text-gray-500">Artist:</span> {extractedMetadata.artist}
              </div>
            )}
            {extractedMetadata.album && (
              <div>
                <span className="text-gray-500">Album:</span> {extractedMetadata.album}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
