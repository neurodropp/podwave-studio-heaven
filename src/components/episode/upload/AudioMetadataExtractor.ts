
import * as musicMetadata from 'music-metadata-browser';

export interface ExtractedMetadata {
  title?: string;
  artist?: string;
  album?: string;
  trackNumber?: number;
  publishDate?: Date | null;
  genre?: string;
  comment?: string;
  imageData?: Blob;
  // Additional metadata fields
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  fileTypeExtension?: string;
  audioBitrate?: number;
  sampleRate?: number;
  channelMode?: string;
  year?: number;
  createDate?: Date | null;
  modifyDate?: Date | null;
  rights?: string;
  duration?: number;
}

export async function extractAudioMetadata(file: File): Promise<ExtractedMetadata> {
  try {
    const metadata = await musicMetadata.parseBlob(file);
    console.log('Raw extracted metadata:', metadata);
    
    const { common, format } = metadata;
    
    // Parse date from metadata
    let publishDate: Date | null = null;
    if (common.date) {
      publishDate = parseDate(common.date);
    } else if (common.year) {
      // Use year if specific date not available
      publishDate = new Date(common.year, 0, 1); // January 1st of the year
    }
    
    // Fall back to creation date or release date if publish date not found
    if (!publishDate && common.originaldate) {
      publishDate = parseDate(common.originaldate);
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
    
    // If all else fails, use current date
    if (!publishDate) {
      publishDate = new Date();
    }
    
    // Try to get cover art if available
    let imageData: Blob | undefined = undefined;
    if (common.picture && common.picture.length > 0) {
      const picture = common.picture[0];
      imageData = new Blob([picture.data], { type: picture.format });
    }
    
    // Try to extract track number
    let trackNumber: number | undefined = undefined;
    if (common.track.no) {
      trackNumber = common.track.no;
    } else if (common.track.of) {
      // This might indicate "track X of Y", try to extract X
      trackNumber = 1; // Default to 1 if we can't parse it
    }
    
    // Extract channel mode
    let channelMode = 'Unknown';
    if (format.numberOfChannels === 1) {
      channelMode = 'Mono';
    } else if (format.numberOfChannels === 2) {
      channelMode = 'Stereo';
    } else if (format.numberOfChannels > 2) {
      channelMode = `${format.numberOfChannels} channels`;
    }
    
    // Extract file extension from name
    const fileTypeExtension = file.name.split('.').pop()?.toLowerCase() || '';
    
    // Create a comprehensive metadata object
    const extractedMetadata: ExtractedMetadata = {
      // Basic metadata
      title: common.title,
      artist: common.artist || common.albumartist,
      album: common.album,
      trackNumber,
      publishDate,
      genre: common.genre ? common.genre[0] : undefined,
      comment: common.comment ? common.comment[0] : undefined,
      imageData,
      
      // Extended file metadata
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      fileTypeExtension,
      audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined, // kbps
      sampleRate: format.sampleRate,
      channelMode,
      year: common.year,
      createDate: file.lastModified ? new Date(file.lastModified) : null,
      modifyDate: file.lastModified ? new Date(file.lastModified) : null,
      rights: common.copyright,
      duration: format.duration ? Math.round(format.duration) : undefined
    };
    
    // Log the extracted metadata for debugging
    console.log('Extracted metadata:', extractedMetadata);
    
    return extractedMetadata;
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
  
  // Try to parse YYYY-MM-DD format
  const isoMatch = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const newDate = new Date(year, month, day);
    if (!isNaN(newDate.getTime())) {
      return newDate;
    }
  }
  
  // Try to extract just a year
  const yearMatch = dateStr.match(/\d{4}/);
  if (yearMatch) {
    const year = parseInt(yearMatch[0], 10);
    return new Date(year, 0, 1); // January 1st of the year
  }
  
  return null;
}
