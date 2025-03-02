
import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { extractAudioMetadata } from "@/components/episode/upload/AudioMetadataExtractor";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { supabase } from "@/integrations/supabase/client";

export const ACCEPTED_FILE_TYPES = [
  "audio/mpeg",    // .mp3
  "audio/wave",    // .wav
  "audio/wav",     // .wav
  "audio/x-m4a",   // .m4a
  "audio/mp4"      // .m4a alternative mime type
];

interface UseEpisodeUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
  podcasts: PodcastOption[];
  onMetadataExtracted?: (hasMetadata: boolean) => void;
}

export interface PodcastOption {
  id: string;
  title: string;
  publisher_id: string;
  publisher_name?: string;
}

export function useEpisodeUpload({ form, podcasts, onMetadataExtracted }: UseEpisodeUploadProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const [showPodcastSelector, setShowPodcastSelector] = useState(false);
  const [hasExtractedMetadata, setHasExtractedMetadata] = useState(false);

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

    // Create audio element to get duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    console.log("Processing file:", file.name);
    
    // Try to extract metadata
    const metadata = await extractAudioMetadata(file);
    console.log("Extracted metadata:", metadata);
    
    let podcastFound = false;
    let metadataFound = false;
    
    // Map metadata to form values
    if (metadata.title) {
      console.log("Setting title to:", metadata.title);
      form.setValue('title', metadata.title);
      metadataFound = true;
    }
    
    // Try to find matching podcast in the database
    if (metadata.artist) {
      console.log("Looking for podcast match for artist:", metadata.artist);
      const matchingPodcast = podcasts.find(p => 
        p.title.toLowerCase() === metadata.artist?.toLowerCase()
      );
      
      if (matchingPodcast) {
        console.log("Found matching podcast:", matchingPodcast.title);
        form.setValue('podcastId', matchingPodcast.id);
        podcastFound = true;
      } else {
        // If podcast not found in database, offer selection
        console.log("No matching podcast found, showing selector");
        setShowPodcastSelector(true);
      }
    }
    
    // Season from album field
    if (metadata.album) {
      // Try to extract season number from album
      const seasonMatch = metadata.album.match(/(\d{1,2})/);
      if (seasonMatch) {
        const seasonNumber = parseInt(seasonMatch[1], 10);
        console.log("Setting season to:", seasonNumber);
        form.setValue('season', seasonNumber);
        metadataFound = true;
      }
    }
    
    // Episode number from track number
    if (metadata.trackNumber) {
      console.log("Setting episode number to:", metadata.trackNumber);
      form.setValue('episodeNumber', metadata.trackNumber);
      metadataFound = true;
    }
    
    // Set publish date if found
    if (metadata.publishDate) {
      console.log("Setting publish date to:", metadata.publishDate.toISOString());
      form.setValue('publishDate', metadata.publishDate.toISOString());
      form.setValue('publish_date', metadata.publishDate.toISOString());
      metadataFound = true;
    }
    
    // Build metadata info for display
    let metadataInfo = [];
    if (metadata.title) metadataInfo.push(`Title: ${metadata.title}`);
    if (metadata.artist) metadataInfo.push(`Podcast: ${metadata.artist}`);
    if (metadata.album) metadataInfo.push(`Season: ${metadata.album}`);
    if (metadata.trackNumber) metadataInfo.push(`Episode: ${metadata.trackNumber}`);
    if (metadata.publishDate) metadataInfo.push(`Date: ${metadata.publishDate.toLocaleDateString()}`);
    
    if (metadataInfo.length > 0) {
      setMetadataMessage(`Metadata extracted: ${metadataInfo.join(' | ')}`);
      setHasExtractedMetadata(true);
    }
    
    audio.addEventListener('loadedmetadata', () => {
      // Set duration in seconds
      const durationInSeconds = Math.round(audio.duration);
      console.log("Setting duration to:", durationInSeconds);
      form.setValue('duration', durationInSeconds);
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
      
      if (onMetadataExtracted) {
        onMetadataExtracted(metadataFound || podcastFound);
      }
      
      toast({
        title: "File Uploaded Successfully",
        description: "Audio file processed and metadata extracted.",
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
      
      if (onMetadataExtracted) {
        onMetadataExtracted(false);
      }
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;
  };

  const handleDeleteFile = () => {
    form.setValue('audioFile', null);
    form.setValue('duration', undefined);
    form.setValue('fileSize', undefined);
    setMetadataMessage(null);
    setShowPodcastSelector(false);
    setHasExtractedMetadata(false);
    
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
    const fetchPodcastDetails = async () => {
      try {
        const { data, error } = await supabase
          .from('podcasts')
          .select('*')
          .eq('id', podcastId)
          .single();
          
        if (error) throw error;
        
        if (data) {
          // Auto-fill team members from podcast
          if (data.host) form.setValue('host', data.host);
          if (data.editor) form.setValue('editor', data.editor);
          if (data.producer) form.setValue('producer', data.producer);
          if (data.sound_designer) form.setValue('sound_designer', data.sound_designer);
          if (data.sound_engineer) form.setValue('sound_engineer', data.sound_engineer);
          if (data.scriptwriter) form.setValue('scriptwriter', data.scriptwriter);
        }
      } catch (error) {
        console.error("Error fetching podcast details:", error);
      }
    };
    
    fetchPodcastDetails();
  };

  return {
    isLoading,
    metadataMessage,
    showPodcastSelector,
    handleFileUpload,
    handleDeleteFile,
    handlePodcastSelect,
    hasExtractedMetadata
  };
}
