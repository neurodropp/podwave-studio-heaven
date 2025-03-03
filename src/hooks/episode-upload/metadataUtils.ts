
import { extractAudioMetadata, ExtractedMetadata } from "@/components/episode/upload/AudioMetadataExtractor";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { PodcastOption } from "./types";
import { autoFillEpisodeData } from "@/utils/metadataFormatters";

/**
 * Processes metadata from an audio file and updates form values
 */
export async function processAudioMetadata(
  file: File,
  form: UseFormReturn<EpisodeFormValues>,
  podcasts: PodcastOption[]
): Promise<{
  metadataFound: boolean;
  podcastFound: boolean;
  podcastToSelect: boolean;
  metadataInfo: string[];
  extendedMetadata: Record<string, any>;
}> {
  const metadata = await extractAudioMetadata(file);
  console.log("Extracted metadata:", metadata);
  
  let podcastFound = false;
  let metadataFound = false;
  let podcastToSelect = false;
  let metadataInfo = [];
  let extendedMetadata: Record<string, any> = {};
  
  // Save all extended metadata for display
  if (metadata.audioBitrate) extendedMetadata.audioBitrate = metadata.audioBitrate;
  if (metadata.sampleRate) extendedMetadata.sampleRate = metadata.sampleRate;
  if (metadata.channelMode) extendedMetadata.channelMode = metadata.channelMode;
  if (metadata.year) extendedMetadata.year = metadata.year;
  if (metadata.createDate) extendedMetadata.createDate = metadata.createDate;
  if (metadata.modifyDate) extendedMetadata.modifyDate = metadata.modifyDate;
  if (metadata.rights) extendedMetadata.rights = metadata.rights;
  if (metadata.publisher) extendedMetadata.publisher = metadata.publisher;
  if (metadata.encodedBy) extendedMetadata.encodedBy = metadata.encodedBy;
  if (metadata.encoderSettings) extendedMetadata.encoderSettings = metadata.encoderSettings;
  if (metadata.bpm) extendedMetadata.bpm = metadata.bpm;
  if (metadata.genre) extendedMetadata.genre = metadata.genre;
  if (metadata.composer) extendedMetadata.composer = metadata.composer;
  if (metadata.comment) extendedMetadata.comment = metadata.comment;
  
  // Add the new properties that were causing errors
  if (metadata.numberOfChannels !== undefined) extendedMetadata.numberOfChannels = metadata.numberOfChannels;
  if (metadata.encodingMode) extendedMetadata.encodingMode = metadata.encodingMode;
  if (metadata.mimeTypes) extendedMetadata.mimeTypes = metadata.mimeTypes;
  if (metadata.duration) extendedMetadata.duration = metadata.duration;
  if (metadata.fileSize) extendedMetadata.fileSize = metadata.fileSize;
  
  // Try to auto-fill form with all available metadata
  const autoFilledFields = autoFillEpisodeData(metadata, form);
  
  if (autoFilledFields.length > 0) {
    metadataFound = true;
    metadataInfo = autoFilledFields.map(field => {
      if (field === 'Title') return `Title: ${metadata.title}`;
      if (field === 'Season' && metadata.album) return `Season: ${metadata.album}`;
      if (field === 'Episode Number') return `Episode: ${metadata.trackNumber}`;
      if (field === 'Podcast (needs selection)') return `Artist: ${metadata.artist}`;
      return field;
    });
  }
  
  // Try to find matching podcast in the database (from artist tag)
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
      
      // Update the metadataInfo if we found a podcast match
      const podcastInfoIndex = metadataInfo.findIndex(info => info.startsWith('Artist:'));
      if (podcastInfoIndex >= 0) {
        metadataInfo[podcastInfoIndex] = `Podcast: ${matchingPodcast.title}`;
      } else {
        metadataInfo.push(`Podcast: ${matchingPodcast.title}`);
      }
    } else {
      // If podcast not found in database, mark for selection
      console.log("No matching podcast found, showing selector");
      podcastToSelect = true;
    }
  }
  
  console.log("Metadata processing complete. Found:", metadataFound, "Podcast found:", podcastFound);
  
  return { metadataFound, podcastFound, podcastToSelect, metadataInfo, extendedMetadata };
}

/**
 * Extracts audio duration and sets file information to form
 */
export function setupAudioDurationHandler(
  file: File,
  form: UseFormReturn<EpisodeFormValues>,
  objectUrl: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    
    audio.addEventListener('loadedmetadata', () => {
      // Set duration in seconds if not already set from metadata
      if (!form.getValues('duration')) {
        const durationInSeconds = Math.round(audio.duration);
        console.log("Setting duration from audio element:", durationInSeconds);
        form.setValue('duration', durationInSeconds);
      }
      
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      URL.revokeObjectURL(objectUrl);
      resolve();
    });

    audio.addEventListener('error', (e) => {
      console.error("Audio loading error:", e);
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to process audio file"));
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;
    audio.load(); // Force loading of the audio file
  });
}
