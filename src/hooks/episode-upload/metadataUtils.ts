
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
}> {
  const metadata = await extractAudioMetadata(file);
  console.log("Extracted metadata:", metadata);
  
  let podcastFound = false;
  let metadataFound = false;
  let podcastToSelect = false;
  let metadataInfo = [];
  
  // Process title
  if (metadata.title) {
    console.log("Setting title to:", metadata.title);
    form.setValue('title', metadata.title);
    metadataFound = true;
    metadataInfo.push(`Title: ${metadata.title}`);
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
      metadataInfo.push(`Podcast: ${metadata.artist}`);
    } else {
      // If podcast not found in database, mark for selection
      console.log("No matching podcast found, showing selector");
      podcastToSelect = true;
      metadataInfo.push(`Podcast: ${metadata.artist} (unmatched)`);
    }
  }
  
  // Process season from album field
  if (metadata.album) {
    metadataInfo.push(`Season: ${metadata.album}`);
    // Try to extract season number from album
    const seasonMatch = metadata.album.match(/(\d{1,2})/);
    if (seasonMatch) {
      const seasonNumber = parseInt(seasonMatch[1], 10);
      console.log("Setting season to:", seasonNumber);
      form.setValue('season', seasonNumber);
      metadataFound = true;
    }
  }
  
  // Process episode number from track number
  if (metadata.trackNumber) {
    console.log("Setting episode number to:", metadata.trackNumber);
    form.setValue('episodeNumber', metadata.trackNumber);
    metadataFound = true;
    metadataInfo.push(`Episode: ${metadata.trackNumber}`);
  }
  
  // Process publish date
  if (metadata.publishDate) {
    console.log("Setting publish date to:", metadata.publishDate.toISOString());
    form.setValue('publishDate', metadata.publishDate.toISOString());
    form.setValue('publish_date', metadata.publishDate.toISOString());
    metadataFound = true;
    metadataInfo.push(`Date: ${metadata.publishDate.toLocaleDateString()}`);
  }
  
  return { metadataFound, podcastFound, podcastToSelect, metadataInfo };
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
      // Set duration in seconds
      const durationInSeconds = Math.round(audio.duration);
      console.log("Setting duration to:", durationInSeconds);
      form.setValue('duration', durationInSeconds);
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      URL.revokeObjectURL(objectUrl);
      resolve();
    });

    audio.addEventListener('error', () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to process audio file"));
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;
  });
}
