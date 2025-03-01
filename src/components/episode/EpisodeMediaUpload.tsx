
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { Loader2, Upload, X } from "lucide-react";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { cn } from "@/lib/utils";
import * as musicMetadata from 'music-metadata-browser';

interface EpisodeMediaUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
}

const ACCEPTED_FILE_TYPES = [
  "audio/mpeg",    // .mp3
  "audio/wave",    // .wav
  "audio/wav",     // .wav
  "audio/x-m4a",   // .m4a
  "audio/mp4"      // .m4a alternative mime type
];

export function EpisodeMediaUpload({ form }: EpisodeMediaUploadProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);

  const extractMetadata = async (file: File) => {
    try {
      const metadata = await musicMetadata.parseBlob(file);
      console.log('Extracted metadata:', metadata);
      
      // Extract common metadata
      const { common, format } = metadata;
      
      // Set basic episode info if available and form fields are empty
      if (common.title && !form.getValues('title')) {
        form.setValue('title', common.title);
      }
      
      if (common.album && !form.getValues('description')) {
        form.setValue('description', `From album: ${common.album}`);
      }

      // Extract other useful metadata
      let metadataInfo = [];
      if (common.artist) metadataInfo.push(`Artist: ${common.artist}`);
      if (common.album) metadataInfo.push(`Album: ${common.album}`);
      if (common.genre && common.genre.length > 0) metadataInfo.push(`Genre: ${common.genre.join(', ')}`);
      if (common.year) metadataInfo.push(`Year: ${common.year}`);
      
      if (metadataInfo.length > 0) {
        setMetadataMessage(`Metadata extracted: ${metadataInfo.join(' | ')}`);
      }
      
      return true;
    } catch (error) {
      console.error('Error extracting metadata:', error);
      return false;
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an MP3, WAV, or M4A file.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setMetadataMessage(null);

    // Create audio element to get duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    // Try to extract metadata
    const metadataExtracted = await extractMetadata(file);
    
    audio.addEventListener('loadedmetadata', () => {
      // Set duration in seconds
      form.setValue('duration', Math.round(audio.duration));
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
      
      toast({
        title: "File Uploaded Successfully",
        description: metadataExtracted 
          ? "Audio file processed and metadata extracted." 
          : "Audio file has been processed.",
      });
    });

    audio.addEventListener('error', () => {
      toast({
        title: "Error",
        description: "Failed to process audio file. Please try again with a different file.",
        variant: "destructive",
      });
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;
  };

  const handleDeleteFile = () => {
    form.setValue('audioFile', null);
    form.setValue('duration', undefined);
    form.setValue('fileSize', undefined);
    setMetadataMessage(null);
  };

  const audioFile = form.watch('audioFile');
  const duration = form.watch('duration');
  const fileSize = form.watch('fileSize');

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="audioFile"
        render={({ field: { value, onChange, ...field } }) => (
          <FormItem>
            <FormLabel>Audio File</FormLabel>
            <FormControl>
              <div className="space-y-4">
                <label 
                  className={cn(
                    "flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors",
                    value && "border-primary"
                  )}
                  htmlFor="audio-upload"
                >
                  <div className="text-center">
                    {isLoading ? (
                      <>
                        <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
                        <p className="mt-2 text-sm text-gray-500">
                          Processing audio file...
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">
                          Upload MP3, WAV, or M4A file (max 200MB)
                        </p>
                      </>
                    )}
                  </div>
                </label>

                {audioFile && !isLoading && (
                  <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">File Information</p>
                        <p className="text-sm text-gray-500">Name: {audioFile.name}</p>
                        {duration && (
                          <p className="text-sm text-gray-500">
                            Duration: {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
                          </p>
                        )}
                        {fileSize && (
                          <p className="text-sm text-gray-500">Size: {formatBytes(fileSize)}</p>
                        )}
                        {metadataMessage && (
                          <p className="text-sm text-emerald-600">{metadataMessage}</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleDeleteFile}
                        className="h-8 w-8"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <Input
                  id="audio-upload"
                  type="file"
                  accept=".mp3,.wav,.m4a"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file);
                    }
                  }}
                  {...field}
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
