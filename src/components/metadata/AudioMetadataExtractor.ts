
import * as musicMetadata from 'music-metadata-browser';

/**
 * Extract metadata from an audio file
 * @param file The audio file to extract metadata from
 * @returns A promise that resolves to an object containing the extracted metadata
 */
export async function extractAudioMetadata(file: File): Promise<Record<string, any>> {
  try {
    console.log("Starting metadata extraction for:", file.name, file.type);
    
    // First attempt: Use musicMetadata library
    try {
      // Extract metadata using music-metadata-browser
      const metadata = await musicMetadata.parseBlob(file, {
        // Enable all possible metadata formats for maximum compatibility
        skipPostHeaders: false,
        skipCovers: false,
        includeChapters: true
      });
      
      console.log("Raw metadata output:", JSON.stringify(metadata, (key, value) => {
        // Filter circular references and functions for console output
        if (typeof value === 'function') return '[Function]';
        if (key === 'data' && Array.isArray(value) && value.length > 100) return '[Binary Data]';
        return value;
      }));
      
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
          // Use array buffer and Uint8Array to avoid Buffer dependency
          const base64String = arrayBufferToBase64(picture.data.buffer);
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
        // Basic metadata
        title: common.title,
        artist: common.artist,
        album: common.album,
        year: common.year,
        genre: common.genre && common.genre.length > 0 ? common.genre[0] : undefined,
        trackNumber: common.track.no,
        totalTracks: common.track.of,
        comment: common.comment && common.comment.length > 0 ? common.comment[0] : undefined,
        
        // Technical metadata
        duration,
        audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined,
        sampleRate: format.sampleRate,
        channelMode,
        
        // File info
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileExtension: file.name.split('.').pop()?.toLowerCase(),
        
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
      };
      
      console.log("Processed metadata:", result);
      return result;
    } catch (error) {
      console.error("Error with musicMetadata library:", error);
      throw error; // Let the fallback handle it
    }
  } catch (error) {
    console.error("Error extracting metadata:", error);
    
    // Extract basic file information using the Audio element as a fallback
    return extractBasicMetadataWithAudioElement(file).then(basicMetadata => {
      return {
        ...basicMetadata,
        error: `Failed to extract detailed metadata: ${error instanceof Error ? error.message : String(error)}`,
        rawError: error,
      };
    });
  }
}

/**
 * Convert ArrayBuffer to Base64 string without using Buffer
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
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
async function extractBasicMetadataWithAudioElement(file: File): Promise<Record<string, any>> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    audio.addEventListener('loadedmetadata', () => {
      // Get basic information from the audio element
      const duration = Math.round(audio.duration);
      
      // Clean up
      URL.revokeObjectURL(objectUrl);
      
      resolve({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileExtension: file.name.split('.').pop()?.toLowerCase(),
        duration,
        // Add any other basic metadata available from the audio element
      });
    });
    
    audio.addEventListener('error', () => {
      // Even if loading fails, return basic file information
      URL.revokeObjectURL(objectUrl);
      
      resolve({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileExtension: file.name.split('.').pop()?.toLowerCase(),
      });
    });
    
    // Set source and trigger load
    audio.src = objectUrl;
    audio.load();
  });
}
