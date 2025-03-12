
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatListeningTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  } else {
    return `${minutes}m ${remainingSeconds}s`;
  }
}

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
    .trim();                   // Trim leading/trailing spaces
}

/**
 * Generates a structured file path for the media storage bucket
 */
export function generateMediaFilePath(options: {
  publisherSlug: string;
  fileType: 'publisher-image' | 'podcast-cover' | 'episode-audio' | 'episode-image';
  fileName: string;
  podcastSlug?: string;
  episodeSlug?: string;
}): string {
  const { publisherSlug, fileType, fileName, podcastSlug, episodeSlug } = options;
  const fileExt = fileName.split('.').pop();
  const uniqueId = crypto.randomUUID().slice(0, 8);
  
  switch (fileType) {
    case 'publisher-image':
      return `${publisherSlug}/img/${uniqueId}.${fileExt}`;
      
    case 'podcast-cover':
      if (!podcastSlug) throw new Error('podcastSlug is required for podcast cover art');
      return `${publisherSlug}/podcasts/${podcastSlug}/img/${uniqueId}.${fileExt}`;
      
    case 'episode-image':
      if (!podcastSlug) throw new Error('podcastSlug is required for episode image');
      if (!episodeSlug) throw new Error('episodeSlug is required for episode image');
      return `${publisherSlug}/podcasts/${podcastSlug}/episodes/${episodeSlug}/img/${uniqueId}.${fileExt}`;
      
    case 'episode-audio':
      if (!podcastSlug) throw new Error('podcastSlug is required for episode audio');
      if (!episodeSlug) throw new Error('episodeSlug is required for episode audio');
      return `${publisherSlug}/podcasts/${podcastSlug}/episodes/${episodeSlug}/${uniqueId}.${fileExt}`;
      
    default:
      throw new Error(`Unknown file type: ${fileType}`);
  }
}
