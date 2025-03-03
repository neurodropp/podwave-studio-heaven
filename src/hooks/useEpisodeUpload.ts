
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { ACCEPTED_FILE_TYPES } from "./episode-upload/constants";
import { 
  UseEpisodeUploadProps, 
  UseEpisodeUploadReturn,
  PodcastOption 
} from "./episode-upload/types";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { autoFillEpisodeData } from "@/utils/metadataFormatters";
import { fetchPodcastDetails } from "./episode-upload/podcastUtils";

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
      
      // Extract metadata using the same method as the metadata viewer
      const metadata = await extractAudioMetadata(file);
      console.log("Extracted metadata:", metadata);
      
      // Save extended metadata for display
      setExtendedMetadata(metadata);
      
      // Try to auto-fill form with all available metadata
      const autoFilledFields = autoFillEpisodeData(metadata, form);
      
      // Check for podcast matching in the artist field
      let podcastFound = false;
      if (metadata.artist) {
        console.log("Looking for podcast match for artist:", metadata.artist);
        
        // First try exact match
        let matchingPodcast = podcasts.find(p => 
          p.title.toLowerCase() === metadata.artist?.toLowerCase()
        );
        
        // If no exact match, try to find a partial match
        if (!matchingPodcast) {
          matchingPodcast = podcasts.find(p => 
            metadata.artist && p.title.toLowerCase().includes(metadata.artist.toLowerCase())
          );
        }
        
        // If still no match, try if any podcast name is contained within the artist string
        if (!matchingPodcast) {
          matchingPodcast = podcasts.find(p => 
            metadata.artist && metadata.artist.toLowerCase().includes(p.title.toLowerCase())
          );
        }
        
        if (matchingPodcast) {
          console.log("Found matching podcast:", matchingPodcast.title);
          form.setValue('podcastId', matchingPodcast.id);
          podcastFound = true;
          
          // Fetch podcast details to auto-fill team members
          fetchPodcastDetails(matchingPodcast.id, form);
        } else {
          // If podcast not found in database, mark for selection
          console.log("No matching podcast found, showing selector");
          setShowPodcastSelector(true);
        }
      } else {
        setShowPodcastSelector(true);
      }
      
      // Set duration if we have it
      if (metadata.duration) {
        form.setValue('duration', metadata.duration);
      } else {
        // Setup audio element for duration extraction if metadata doesn't have it
        const audio = new Audio(objectUrl);
        audio.addEventListener('loadedmetadata', () => {
          const durationInSeconds = Math.round(audio.duration);
          console.log("Setting duration from audio element:", durationInSeconds);
          form.setValue('duration', durationInSeconds);
          URL.revokeObjectURL(objectUrl);
        });
        audio.addEventListener('error', (e) => {
          console.error("Audio loading error:", e);
          URL.revokeObjectURL(objectUrl);
        });
        audio.load();
      }
      
      // Set file size
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      
      // Set metadata message
      if (autoFilledFields.length > 0) {
        setMetadataMessage(`Metadata extracted: ${autoFilledFields.join(' | ')}`);
        setHasExtractedMetadata(true);
      } else {
        setMetadataMessage("No metadata found in file. Please fill in the details manually.");
      }
      
      // Show success toast
      toast({
        title: "File Uploaded Successfully",
        description: autoFilledFields.length > 0
          ? "Audio file processed and metadata extracted." 
          : "Audio file processed. Please fill in the missing details.",
      });
      
      // Notify parent component about metadata extraction
      if (onMetadataExtracted) {
        onMetadataExtracted(autoFilledFields.length > 0 || podcastFound);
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
