import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { Loader2, Upload } from "lucide-react";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

interface EpisodeMediaUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
}

export function EpisodeMediaUpload({ form }: EpisodeMediaUploadProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setIsLoading(true);

    // Create audio element to get duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    audio.addEventListener('loadedmetadata', () => {
      // Set duration in seconds
      form.setValue('duration', Math.round(audio.duration));
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
    });

    audio.addEventListener('error', () => {
      toast({
        title: "Error",
        description: "Failed to load audio file. Please try again.",
        variant: "destructive",
      });
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;

    // Set file size in bytes
    form.setValue('fileSize', file.size);
    form.setValue('audioFile', file);
  };

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="audioFile"
        render={({ field: { value, onChange, ...field } }) => (
          <FormItem>
            <FormLabel>Audio File</FormLabel>
            <FormControl>
              <div className="flex items-center gap-4">
                <label 
                  className="flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  htmlFor="audio-upload"
                >
                  <div className="text-center">
                    {isLoading ? (
                      <>
                        <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
                        <p className="mt-2 text-sm text-gray-500">
                          Retrieving information...
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">
                          {value ? value.name : "Upload MP3 file (max 200MB)"}
                        </p>
                      </>
                    )}
                  </div>
                </label>
                <Input
                  id="audio-upload"
                  type="file"
                  accept="audio/mpeg"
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