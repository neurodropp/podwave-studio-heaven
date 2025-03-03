
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { processAudioMetadata, setupAudioDurationHandler } from "./episode-upload/metadataUtils";
import { fetchPodcastDetails } from "./episode-upload/podcastUtils";
import { ACCEPTED_FILE_TYPES } from "./episode-upload/constants";
import { 
  UseEpisodeUploadProps, 
  UseEpisodeUploadReturn,
  PodcastOption 
} from "./episode-upload/types";
import { supabase } from "@/integrations/supabase/client";
import { autoFillEpisodeData } from "@/utils/metadataFormatters";

// Re-export types and constants for backward compatibility
export { ACCEPTED_FILE_TYPES };
export type { PodcastOption };

export function useEpisodeUpload({ 
  form, 
  podcasts, 
  onMetadataExtracted 
}: UseEpisodeUploadProps): UseEpisodeUploadReturn {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const [showPodcastSelector, setShowPodcastSelector] = useState(false);
  const [hasExtractedMetadata, setHasExtractedMetadata] = useState(false);
  const [extendedMetadata, setExtendedMetadata] = useState<Record<string, any>>({});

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
    setShowPodcastSelector(false);
    setHasExtractedMetadata(false);
    setExtendedMetadata({});
    
    try {
      console.log("Processing file:", file.name, "Type:", file.type);
      
      // Create object URL for the audio element
      const objectUrl = URL.createObjectURL(file);
      
      // Process metadata from the audio file
      const { metadataFound, podcastFound, podcastToSelect, metadataInfo, extendedMetadata: metadata } = 
        await processAudioMetadata(file, form, podcasts);
      
      // Save extended metadata for display
      setExtendedMetadata(metadata);
      
      // Show podcast selector if needed
      if (podcastToSelect) {
        setShowPodcastSelector(true);
      }
      
      // Set metadata message if we have information
      if (metadataInfo.length > 0) {
        setMetadataMessage(`Metadata extracted: ${metadataInfo.join(' | ')}`);
        setHasExtractedMetadata(true);
      } else {
        // Try to auto-fill more fields if minimal metadata was found
        const autoFilledFields = autoFillEpisodeData(metadata, form);
        
        if (autoFilledFields.length > 0) {
          setMetadataMessage(`Auto-filled fields: ${autoFilledFields.join(', ')}`);
          setHasExtractedMetadata(true);
        } else {
          setMetadataMessage("No metadata found in file. Please fill in the details manually.");
        }
      }
      
      // Setup audio element for duration extraction
      await setupAudioDurationHandler(file, form, objectUrl);
      
      // Show success toast
      toast({
        title: "File Uploaded Successfully",
        description: metadataFound 
          ? "Audio file processed and metadata extracted." 
          : "Audio file processed. Please fill in the missing details.",
      });
      
      // Notify parent component about metadata extraction
      if (onMetadataExtracted) {
        onMetadataExtracted(metadataFound || podcastFound);
      }
      
      console.log("File processing complete. Form values:", form.getValues());
    } catch (error) {
      console.error("Error processing audio file:", error);
      toast({
        title: "Error",
        description: "Failed to process audio file. Please try again with a different file.",
        variant: "destructive",
      });
      
      if (onMetadataExtracted) {
        onMetadataExtracted(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFile = () => {
    form.setValue('audioFile', null);
    form.setValue('duration', undefined);
    form.setValue('fileSize', undefined);
    setMetadataMessage(null);
    setShowPodcastSelector(false);
    setHasExtractedMetadata(false);
    setExtendedMetadata({});
    
    if (onMetadataExtracted) {
      onMetadataExtracted(false);
    }
  };
  
  const handlePodcastSelect = (podcastId: string) => {
    form.setValue('podcastId', podcastId);
    
    // Find the selected podcast
    const selectedPodcast = podcasts.find(p => p.id === podcastId);
    if (selectedPodcast) {
      console.log("Selected podcast:", selectedPodcast.title);
      toast({
        title: "Podcast Selected",
        description: `Selected podcast: ${selectedPodcast.title}`,
      });
    }
    
    setShowPodcastSelector(false);
    
    // Fetch podcast details to auto-fill team members
    fetchPodcastDetails(podcastId, form);
  };

  return {
    isLoading,
    metadataMessage,
    showPodcastSelector,
    handleFileUpload,
    handleDeleteFile,
    handlePodcastSelect,
    hasExtractedMetadata,
    extendedMetadata
  };
}
