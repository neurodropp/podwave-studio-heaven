
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { UploadDropzone } from "@/components/episode/upload/UploadDropzone";
import { MetadataDisplay } from "@/components/episode/upload/MetadataDisplay";
import { PodcastSelector } from "@/components/episode/upload/PodcastSelector";
import { useEpisodeUpload } from "@/hooks/useEpisodeUpload";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { autoFillEpisodeData } from "@/utils/metadataFormatters";
import { toast } from "@/components/ui/use-toast";

interface EpisodeUploadStepProps {
  episodeForm: UseFormReturn<EpisodeFormValues>;
  onGoBack: () => void;
  onContinue: () => void;
}

export function EpisodeUploadStep({
  episodeForm,
  onGoBack,
  onContinue,
}: EpisodeUploadStepProps) {
  // Fetch podcasts for selection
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
    form: episodeForm, 
    podcasts,
    onMetadataExtracted: (hasMetadata) => {
      // Auto-continue if metadata was extracted
      if (hasMetadata && episodeForm.watch('podcastId')) {
        // Only auto-continue if both metadata and podcast ID are available
        // onContinue();
      }
    }
  });

  const audioFile = episodeForm.watch('audioFile');
  const duration = episodeForm.watch('duration');
  const fileSize = episodeForm.watch('fileSize');
  const podcastId = episodeForm.watch('podcastId');

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Upload Audio File</h3>
        <p className="text-sm text-gray-500">
          Start by uploading your episode audio file. We'll extract metadata to pre-fill your episode details.
        </p>
        
        <UploadDropzone 
          isLoading={isLoading} 
          value={audioFile} 
          onFileSelect={handleFileUpload} 
        />

        {showPodcastSelector && (
          <div className="mt-4">
            <PodcastSelector
              podcasts={podcasts}
              onPodcastSelect={handlePodcastSelect}
            />
          </div>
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

      <div className="flex justify-between">
        <Button 
          type="button"
          variant="outline"
          onClick={onGoBack}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        
        {audioFile && !isLoading && podcastId && (
          <Button 
            type="button"
            onClick={onContinue}
          >
            Continue to Episode Details
          </Button>
        )}
      </div>
    </div>
  );
}
