
import { extractAudioMetadata } from "@/components/episode/upload/AudioMetadataExtractor";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { PodcastOption } from "./types";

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
  
  // Process title (from title tag)
  if (metadata.title) {
    console.log("Setting title to:", metadata.title);
    form.setValue('title', metadata.title);
    metadataFound = true;
    metadataInfo.push(`Title: ${metadata.title}`);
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
      metadataInfo.push(`Podcast: ${matchingPodcast.title}`);
    } else {
      // If podcast not found in database, mark for selection
      console.log("No matching podcast found, showing selector");
      podcastToSelect = true;
      metadataInfo.push(`Podcast: ${metadata.artist} (unmatched)`);
    }
  }
  
  // Process season from album field
  if (metadata.album) {
    // Try to extract season number from album
    // Look for patterns like "Season 1", "S01", "Series 2", etc.
    const seasonPatterns = [
      /season\s*(\d{1,2})/i,  // Season 1, season1
      /s\s*(\d{1,2})/i,       // S 1, S1
      /series\s*(\d{1,2})/i,  // Series 1
      /(\d{1,2})/             // Just the number as fallback
    ];
    
    let seasonNumber = null;
    for (const pattern of seasonPatterns) {
      const match = metadata.album.match(pattern);
      if (match) {
        seasonNumber = parseInt(match[1], 10);
        break;
      }
    }
    
    if (seasonNumber) {
      console.log("Setting season to:", seasonNumber);
      form.setValue('season', seasonNumber);
      metadataFound = true;
      metadataInfo.push(`Season: ${seasonNumber}`);
    } else {
      metadataInfo.push(`Album: ${metadata.album}`);
    }
  }
  
  // Process episode number from track number
  if (metadata.trackNumber) {
    console.log("Setting episode number to:", metadata.trackNumber);
    form.setValue('episodeNumber', metadata.trackNumber);
    metadataFound = true;
    
    if (metadata.totalTracks) {
      metadataInfo.push(`Episode: ${metadata.trackNumber}/${metadata.totalTracks}`);
    } else {
      metadataInfo.push(`Episode: ${metadata.trackNumber}`);
    }
  }
  
  // Process publish date
  if (metadata.publishDate) {
    console.log("Setting publish date to:", metadata.publishDate.toISOString());
    form.setValue('publishDate', metadata.publishDate.toISOString());
    form.setValue('publish_date', metadata.publishDate.toISOString());
    metadataFound = true;
    metadataInfo.push(`Date: ${metadata.publishDate.toLocaleDateString()}`);
  }
  
  // Set duration directly if available from metadata
  if (metadata.duration) {
    console.log("Setting duration from metadata:", metadata.duration);
    form.setValue('duration', metadata.duration);
  }
  
  // Add copyright information to description if available
  if (metadata.rights && !form.getValues('description')) {
    const description = `${form.getValues('description') || ''}\n\n${metadata.rights}`.trim();
    form.setValue('description', description);
    metadataFound = true;
    // Don't add to metadataInfo since we already display rights separately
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
