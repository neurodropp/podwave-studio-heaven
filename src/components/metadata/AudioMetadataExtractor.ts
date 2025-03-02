
import * as musicMetadata from 'music-metadata-browser';

/**
 * Extract metadata from an audio file
 * @param file The audio file to extract metadata from
 * @returns A promise that resolves to an object containing the extracted metadata
 */
export async function extractAudioMetadata(file: File): Promise<Record<string, any>> {
  console.log("Starting metadata extraction for:", file.name, file.type);
  
  // First extract basic file info in case detailed extraction fails
  const basicInfo = {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    fileExtension: file.name.split('.').pop()?.toLowerCase(),
  };
  
  try {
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
      
      // ID3 specific information
      composer: common.composer && common.composer.length > 0 ? common.composer[0] : undefined,
      publisher: common.label && common.label.length > 0 ? common.label[0] : undefined,
      copyright: common.copyright,
      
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
      extractionSuccess: true
    };
    
    console.log("Processed metadata:", result);
    return result;
  } catch (error) {
    console.error("Error extracting metadata:", error);
    
    // Try alternative extraction method as fallback
    try {
      return await extractBasicMetadataWithMediaTags(file, basicInfo);
    } catch (mediaTagsError) {
      console.error("MediaTags fallback failed:", mediaTagsError);
      
      // Use Audio element as final fallback
      return extractBasicMetadataWithAudioElement(file, basicInfo, error);
    }
  }
}

/**
 * Alternative extraction using jsmediatags-like approach
 */
async function extractBasicMetadataWithMediaTags(file: File, basicInfo: Record<string, any>): Promise<Record<string, any>> {
  return new Promise((resolve, reject) => {
    // Simple ID3 tag extraction for common browsers
    const fileReader = new FileReader();
    
    fileReader.onload = function() {
      try {
        const uint8Array = new Uint8Array(fileReader.result as ArrayBuffer);
        const id3Data: Record<string, any> = {};
        
        // Very simple ID3v1 tag detection at the end of file
        if (uint8Array.length > 128) {
          const end = uint8Array.length - 128;
          const tag = String.fromCharCode(...Array.from(uint8Array.slice(end, end + 3)));
          
          if (tag === 'TAG') {
            console.log("ID3v1 tag found");
            // Extract basic ID3v1 info (very simplified)
            const title = String.fromCharCode(...Array.from(uint8Array.slice(end + 3, end + 33))).replace(/\0/g, '').trim();
            const artist = String.fromCharCode(...Array.from(uint8Array.slice(end + 33, end + 63))).replace(/\0/g, '').trim();
            const album = String.fromCharCode(...Array.from(uint8Array.slice(end + 63, end + 93))).replace(/\0/g, '').trim();
            
            if (title) id3Data.title = title;
            if (artist) id3Data.artist = artist;
            if (album) id3Data.album = album;
          }
        }

        // Extremely basic ID3v2 header detection (first 10 bytes)
        if (uint8Array.length > 10) {
          const id3Header = String.fromCharCode(...Array.from(uint8Array.slice(0, 3)));
          if (id3Header === 'ID3') {
            console.log("ID3v2 header detected");
            // We won't parse ID3v2 tags in detail, just note their presence
            id3Data.hasID3v2 = true;
          }
        }
        
        // Try to detect MP3 frames to estimate duration and bitrate
        let mp3Info = detectMP3Frames(uint8Array);
        
        resolve({
          ...basicInfo,
          ...id3Data,
          ...mp3Info,
          extractionMethod: 'BasicReader',
          extractionSuccess: Object.keys(id3Data).length > 0 || mp3Info.duration > 0
        });
      } catch (error) {
        console.error("Error in basic tag reader:", error);
        reject(error);
      }
    };
    
    fileReader.onerror = function() {
      reject(new Error("FileReader failed"));
    };
    
    fileReader.readAsArrayBuffer(file);
  });
}

/**
 * Very basic MP3 frame detection to estimate duration
 */
function detectMP3Frames(data: Uint8Array): { duration: number, bitrate?: number } {
  try {
    // This is a very simplified MP3 frame detection
    // Real implementation would be much more complex
    let frameCount = 0;
    let totalBitrate = 0;
    
    // MP3 bitrates table (simplification)
    const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
    
    // Check for MP3 frame headers (very simplified)
    for (let i = 0; i < data.length - 4; i++) {
      // Look for frame sync (11 bits set to 1)
      if (data[i] === 0xFF && (data[i + 1] & 0xE0) === 0xE0) {
        frameCount++;
        
        // Extract bitrate info (simplified)
        const bitrateIndex = (data[i + 2] & 0xF0) >> 4;
        if (bitrateIndex > 0 && bitrateIndex < bitrates.length) {
          totalBitrate += bitrates[bitrateIndex];
        }
        
        // Skip ahead to save processing time
        i += 100; // Skip roughly one frame
      }
    }
    
    // Rough duration estimate (very approximate)
    // Using average frame size of 26ms at 44.1kHz
    let duration = Math.round(frameCount * 0.026);
    
    // Estimate bitrate
    let bitrate = frameCount > 0 ? Math.round(totalBitrate / frameCount) : undefined;
    
    return { duration, bitrate };
  } catch (error) {
    console.error("MP3 frame detection error:", error);
    return { duration: 0 };
  }
}

/**
 * Convert ArrayBuffer to Base64 string without using Buffer
 */
function arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/**
 * Extract basic metadata using the Audio element as a fallback
 */
async function extractBasicMetadataWithAudioElement(
  file: File, 
  basicInfo: Record<string, any>,
  originalError: any
): Promise<Record<string, any>> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    audio.addEventListener('loadedmetadata', () => {
      // Get basic information from the audio element
      const duration = Math.round(audio.duration);
      
      // Clean up
      URL.revokeObjectURL(objectUrl);
      
      resolve({
        ...basicInfo,
        duration,
        extractionMethod: 'AudioElement',
        extractionSuccess: false,
        error: `Failed to extract detailed metadata: ${originalError instanceof Error ? originalError.message : String(originalError)}`,
        rawError: originalError,
      });
    });
    
    audio.addEventListener('error', () => {
      // Even if loading fails, return basic file information
      URL.revokeObjectURL(objectUrl);
      
      resolve({
        ...basicInfo,
        extractionMethod: 'Failed',
        extractionSuccess: false,
        error: `Failed to extract detailed metadata: ${originalError instanceof Error ? originalError.message : String(originalError)}`,
        rawError: originalError,
      });
    });
    
    // Set source and trigger load
    audio.src = objectUrl;
    audio.load();
  });
}
