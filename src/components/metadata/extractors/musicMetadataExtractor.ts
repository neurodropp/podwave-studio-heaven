
/**
 * Primary metadata extraction using music-metadata-browser
 */
import * as musicMetadata from 'music-metadata-browser';
import { arrayBufferToBase64 } from './arrayBufferUtils';

/**
 * Primary extraction method using music-metadata-browser
 */
export async function extractWithMusicMetadata(file: File, basicInfo: Record<string, any>): Promise<Record<string, any>> {
  // Extract metadata using music-metadata-browser with specific options for better compatibility
  const metadata = await musicMetadata.parseBlob(file, {
    skipPostHeaders: false,
    skipCovers: false,
    includeChapters: true,
    duration: true
  });
  
  console.log("Raw metadata successfully extracted:", metadata);
  
  const { common, format, native } = metadata;
  
  // Process and combine all ID3 tags - be very defensive here
  const id3v1 = native['ID3v1'] || [];
  const id3v22 = native['ID3v2.2'] || [];
  const id3v23 = native['ID3v2.3'] || [];
  const id3v24 = native['ID3v2.4'] || [];
  const id3v2 = [...id3v24, ...id3v23, ...id3v22]; // Prioritize newer versions
  
  console.log("ID3 tags found:", {
    'ID3v1': id3v1.length,
    'ID3v2.2': id3v22.length,
    'ID3v2.3': id3v23.length,
    'ID3v2.4': id3v24.length
  });
  
  // Create a more accessible format for ID3v2 tags
  const id3v2Tags: Record<string, any> = {};
  id3v2.forEach(tag => {
    try {
      // Skip tags with binary data for display purposes
      if (tag.id && (typeof tag.value === 'string' || typeof tag.value === 'number')) {
        id3v2Tags[tag.id] = tag.value;
      } else if (tag.id) {
        id3v2Tags[tag.id] = '[Complex Data]';
      }
    } catch (error) {
      console.error(`Error processing tag ${tag.id}:`, error);
    }
  });
  
  // Also add the id3v1 tags if available
  id3v1.forEach(tag => {
    try {
      if (tag.id && !id3v2Tags[tag.id]) {
        id3v2Tags[tag.id] = tag.value;
      }
    } catch (error) {
      console.error(`Error processing ID3v1 tag ${tag.id}:`, error);
    }
  });
  
  // Format duration to seconds
  const duration = format.duration ? Math.round(format.duration) : undefined;
  
  // Get channel configuration
  let channelMode = 'Unknown';
  if (format.numberOfChannels === 1) {
    channelMode = 'Mono';
  } else if (format.numberOfChannels === 2) {
    channelMode = 'Stereo';
  } else if (format.numberOfChannels > 2) {
    channelMode = `${format.numberOfChannels} channels`;
  }
  
  // Try to extract encoding mode 
  let encodingMode = undefined;
  try {
    // First try to get it from ID3 tags
    const modeTag = id3v2Tags.TMED || id3v2Tags.TCOM;
    if (modeTag && typeof modeTag === 'string') {
      if (modeTag.toLowerCase().includes('joint stereo') || modeTag.includes('mode 1')) {
        encodingMode = 'Joint Stereo (Mode 1)';
      } else if (modeTag.toLowerCase().includes('stereo') || modeTag.includes('mode 0')) {
        encodingMode = 'Stereo (Mode 0)';
      } else if (modeTag.toLowerCase().includes('dual') || modeTag.includes('mode 2')) {
        encodingMode = 'Dual Channel (Mode 2)';
      } else if (modeTag.toLowerCase().includes('mono') || modeTag.includes('mode 3')) {
        encodingMode = 'Mono (Mode 3)';
      } else {
        encodingMode = modeTag;
      }
    } else if (format.codecProfile) {
      encodingMode = format.codecProfile;
    }
  } catch (error) {
    console.error("Failed to extract encoding mode:", error);
  }
  
  // Get MIME types
  const mimeTypes = [];
  if (file.type) {
    mimeTypes.push(file.type);
  }
  
  // Add common MIME types for the file extension
  const fileExt = file.name.split('.').pop()?.toLowerCase();
  if (fileExt === 'mp3') {
    mimeTypes.push('audio/mp3', 'audio/x-mp3', 'audio/mpeg', 'audio/mpg', 'audio/x-mpeg', 'application/octet-stream');
  } else if (fileExt === 'wav') {
    mimeTypes.push('audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave', 'application/octet-stream');
  } else if (fileExt === 'm4a') {
    mimeTypes.push('audio/m4a', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'application/octet-stream');
  }
  
  // Try to extract album art
  let albumArt = null;
  if (common.picture && common.picture.length > 0) {
    try {
      const picture = common.picture[0];
      // Using browser-safe method to convert binary data to base64
      const base64String = arrayBufferToBase64(picture.data.buffer || picture.data);
      albumArt = {
        format: picture.format,
        dataUrl: `data:${picture.format};base64,${base64String}`
      };
    } catch (error) {
      console.error("Failed to process album art:", error);
    }
  }
  
  // Extract important date information
  const now = new Date();
  const createDate = file.lastModified ? new Date(file.lastModified) : now;
  const modifyDate = file.lastModified ? new Date(file.lastModified) : now;
  
  // Try to extract date from various fields
  let date = undefined;
  if (common.date) {
    date = common.date;
  } else if (id3v2Tags.TDAT) {
    date = id3v2Tags.TDAT;
  }
  
  // Try to extract time from various fields
  let time = undefined;
  if (id3v2Tags.TIME) {
    time = id3v2Tags.TIME;
  }
  
  // Create result object with all metadata
  const result = {
    ...basicInfo,
    // Basic metadata
    title: common.title,
    artist: common.artist,
    album: common.album,
    year: common.year,
    genre: common.genre && common.genre.length > 0 ? common.genre[0] : undefined,
    trackNumber: common.track?.no,
    totalTracks: common.track?.of,
    comment: common.comment && common.comment.length > 0 ? common.comment[0] : undefined,
    
    // Technical metadata
    duration,
    audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined,
    sampleRate: format.sampleRate,
    channelMode,
    encodingMode,
    mimeTypes: mimeTypes.length > 0 ? mimeTypes : undefined,
    
    // ID3 specific information
    composer: common.composer && common.composer.length > 0 ? common.composer[0] : undefined,
    publisher: common.label && common.label.length > 0 ? common.label[0] : undefined,
    copyright: common.copyright,
    date,
    time,
    createDate,
    modifyDate,
    
    // More ID3 data
    bpm: common.bpm,
    lyrics: id3v2Tags.USLT || id3v2Tags.SYLT,
    albumArt,
    
    // All raw data for display
    rawCommon: common,
    rawFormat: format,
    rawNative: native,
    id3v1Tags: id3v1,
    id3v2Tags: id3v2Tags,
    
    // Extraction status
    extractionSuccess: true,
    extractionMethod: 'music-metadata'
  };
  
  console.log("Processed metadata:", result);
  return result;
}
