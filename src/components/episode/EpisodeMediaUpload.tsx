
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UploadDropzone } from "./upload/UploadDropzone";
import { MetadataDisplay } from "./upload/MetadataDisplay";
import { PodcastSelector } from "./upload/PodcastSelector";
import { useEpisodeUpload, PodcastOption } from "@/hooks/useEpisodeUpload";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";

interface EpisodeMediaUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
  onMetadataExtracted?: (hasMetadata: boolean) => void;
}

export function EpisodeMediaUpload({ form, onMetadataExtracted }: EpisodeMediaUploadProps) {
  // Fetch podcasts for dropdown selector
  const { data: podcasts = [] } = useQuery({
    queryKey: ['podcasts'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          id,
          title,
          publisher_id,
          publishers(name)
        `);
      
      if (error) throw error;
      
      return data?.map(podcast => ({
        id: podcast.id,
        title: podcast.title,
        publisher_id: podcast.publisher_id,
        publisher_name: Array.isArray(podcast.publishers) && podcast.publishers.length > 0 
          ? podcast.publishers[0].name 
          : undefined
      })) || [];
    }
  });

  const {
    isLoading,
    metadataMessage,
    showPodcastSelector,
    handleFileUpload,
    handleDeleteFile,
    handlePodcastSelect,
    hasExtractedMetadata,
    extendedMetadata
  } = useEpisodeUpload({ 
    form, 
    podcasts,
    onMetadataExtracted
  });

  const audioFile = form.watch('audioFile');
  const duration = form.watch('duration');
  const fileSize = form.watch('fileSize');

  console.log("Form values in MediaUpload:", form.getValues()); // Debug log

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
                <UploadDropzone 
                  isLoading={isLoading} 
                  value={value} 
                  onFileSelect={handleFileUpload} 
                />

                {showPodcastSelector && (
                  <PodcastSelector
                    podcasts={podcasts}
                    onPodcastSelect={handlePodcastSelect}
                  />
                )}

                {audioFile && !isLoading && (
                  <MetadataDisplay
                    audioFile={audioFile}
                    duration={duration}
                    fileSize={fileSize}
                    metadataMessage={metadataMessage}
                    onDeleteFile={handleDeleteFile}
                    extendedMetadata={extendedMetadata}
                  />
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
