
import * as musicMetadata from 'music-metadata-browser';

export interface ExtractedMetadata {
  // Basic metadata
  title?: string;
  artist?: string;
  album?: string;
  trackNumber?: number;
  totalTracks?: number;
  publishDate?: Date | null;
  genre?: string;
  comment?: string;
  imageData?: Blob;
  
  // Technical metadata
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  fileTypeExtension?: string;
  audioBitrate?: number;
  sampleRate?: number;
  channelMode?: string;
  numberOfChannels?: number;
  encodingMode?: string;
  mimeTypes?: string[];
  
  // Extended metadata
  year?: number;
  createDate?: Date | null;
  modifyDate?: Date | null;
  rights?: string;
  duration?: number;
  
  // Additional ID3 metadata
  composer?: string;
  publisher?: string;
  encodedBy?: string;
  encoderSettings?: string;
  bpm?: number;
}

export async function extractAudioMetadata(file: File): Promise<ExtractedMetadata> {
  try {
    const metadata = await musicMetadata.parseBlob(file);
    console.log('Raw extracted metadata:', metadata);
    
    const { common, format, native } = metadata;
    
    // Get ID3 tags (try different versions)
    const id3 = native['ID3v2.4'] || native['ID3v2.3'] || native['ID3v1'] || [];
    console.log('ID3 tags:', id3);
    
    // Parse date from metadata (cascade through possible date fields)
    let publishDate: Date | null = null;
    
    if (common.date) {
      publishDate = parseDate(common.date);
    } else if (common.originaldate) {
      publishDate = parseDate(common.originaldate);
    } else if (common.year) {
      // Use year if specific date not available
      publishDate = new Date(common.year, 0, 1); // January 1st of the year
    }
    
    // If all else fails, try to find any date-like fields in native tags
    if (!publishDate) {
      const recordingTimeTag = id3.find(tag => tag.id === 'TDRC');
      if (recordingTimeTag && recordingTimeTag.value) {
        publishDate = parseDate(recordingTimeTag.value);
      }
    }
    
    // If still no date found, use current date
    if (!publishDate) {
      publishDate = new Date();
    }
    
    // Try to get cover art if available
    let imageData: Blob | undefined = undefined;
    if (common.picture && common.picture.length > 0) {
      const picture = common.picture[0];
      imageData = new Blob([picture.data], { type: picture.format });
    }
    
    // Extract track number and total tracks
    let trackNumber: number | undefined = undefined;
    let totalTracks: number | undefined = undefined;
    
    if (common.track) {
      if (typeof common.track.no === 'number') {
        trackNumber = common.track.no;
      }
      if (typeof common.track.of === 'number') {
        totalTracks = common.track.of;
      }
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
    
    // Extra metadata from ID3 tags
    const getBpm = () => {
      const bpmTag = id3.find(tag => tag.id === 'TBPM');
      if (bpmTag && bpmTag.value) {
        const bpm = parseFloat(bpmTag.value);
        return isNaN(bpm) ? undefined : bpm;
      }
      return undefined;
    };
    
    const getPublisher = () => {
      const publisherTag = id3.find(tag => tag.id === 'TPUB');
      return publisherTag ? publisherTag.value : undefined;
    };
    
    const getEncodedBy = () => {
      const encodedByTag = id3.find(tag => tag.id === 'TENC');
      return encodedByTag ? encodedByTag.value : undefined;
    };
    
    const getEncoderSettings = () => {
      const encoderTag = id3.find(tag => tag.id === 'TSSE');
      return encoderTag ? encoderTag.value : undefined;
    };
    
    // Create a comprehensive metadata object
    const extractedMetadata: ExtractedMetadata = {
      // Basic metadata
      title: common.title,
      artist: common.artist || common.albumartist,
      album: common.album,
      trackNumber,
      totalTracks,
      publishDate,
      genre: common.genre && common.genre.length > 0 ? common.genre[0] : undefined,
      comment: common.comment && common.comment.length > 0 ? common.comment[0] : undefined,
      imageData,
      
      // Technical metadata
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      fileTypeExtension,
      audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined, // kbps
      sampleRate: format.sampleRate,
      channelMode,
      
      // Extended metadata
      year: common.year,
      createDate: file.lastModified ? new Date(file.lastModified) : null,
      modifyDate: file.lastModified ? new Date(file.lastModified) : null,
      rights: common.copyright,
      duration: format.duration ? Math.round(format.duration) : undefined,
      
      // Additional ID3 metadata
      composer: common.composer && common.composer.length > 0 ? common.composer[0] : undefined,
      publisher: getPublisher(),
      encodedBy: getEncodedBy(),
      encoderSettings: getEncoderSettings(),
      bpm: getBpm()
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
