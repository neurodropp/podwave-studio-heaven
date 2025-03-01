
import * as musicMetadata from 'music-metadata-browser';

export interface ExtractedMetadata {
  title?: string;
  artist?: string;
  album?: string;
  trackNumber?: number;
  publishDate?: Date | null;
}

export async function extractAudioMetadata(file: File): Promise<ExtractedMetadata> {
  try {
    const metadata = await musicMetadata.parseBlob(file);
    console.log('Extracted metadata:', metadata);
    
    const { common } = metadata;
    
    // Parse date from metadata
    let publishDate: Date | null = null;
    if (common.date) {
      publishDate = parseDate(common.date);
    }
    
    // Fall back to copyright date if date not found
    if (!publishDate && common.copyright) {
      // Extract year from copyright string (e.g., "© 2023")
      const yearMatch = common.copyright.match(/\d{4}/);
      if (yearMatch) {
        const year = parseInt(yearMatch[0], 10);
        publishDate = new Date(year, 0, 1); // Default to January 1st
      }
    }
    
    return {
      title: common.title,
      artist: common.artist,
      album: common.album,
      trackNumber: common.track.no,
      publishDate
    };
  } catch (error) {
    console.error('Error extracting metadata:', error);
    return {};
  }
}

// Parse various date formats
export function parseDate(dateStr: string | undefined): Date | null {
  if (!dateStr) return null;
  
  // Try to parse standard date format
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date;
  }
  
  // Try to parse DD/MM/YYYY format
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Months are 0-indexed
    const year = parseInt(parts[2], 10);
    const newDate = new Date(year, month, day);
    if (!isNaN(newDate.getTime())) {
      return newDate;
    }
  }
  
  return null;
}
