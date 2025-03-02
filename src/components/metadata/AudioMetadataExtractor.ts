
/**
 * AudioMetadataExtractor - extracts metadata from audio files
 * This implementation is inspired by the id3 Dart library approach
 * (https://github.com/sanket143/id3) but implemented in JavaScript
 * for browser compatibility.
 */

// Use music-metadata-browser as the primary extractor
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
    // Try the primary extraction method using music-metadata-browser
    const result = await extractWithMusicMetadata(file, basicInfo);
    return result;
  } catch (primaryError) {
    console.error("Primary extraction failed:", primaryError);
    
    // If primary method fails, try manual ID3 extraction (inspired by id3 Dart library)
    try {
      const manualResult = await extractWithManualID3Reader(file, basicInfo);
      return {
        ...manualResult,
        primaryError: String(primaryError)
      };
    } catch (manualError) {
      console.error("Manual extraction failed:", manualError);
      
      // Last resort: use Audio element to at least get duration
      return extractBasicMetadataWithAudioElement(file, basicInfo, primaryError);
    }
  }
}

/**
 * Primary extraction method using music-metadata-browser
 */
async function extractWithMusicMetadata(file: File, basicInfo: Record<string, any>): Promise<Record<string, any>> {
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

/**
 * Manual ID3 extraction implementation
 * Inspired by the approach used in the id3 Dart library
 */
async function extractWithManualID3Reader(file: File, basicInfo: Record<string, any>): Promise<Record<string, any>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      try {
        const arrayBuffer = reader.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        
        // Parse ID3 headers manually
        const id3Data = parseID3Tags(uint8Array);
        
        // Try to detect MP3 frames to estimate duration and bitrate
        const mp3Info = detectMP3Frames(uint8Array);
        
        resolve({
          ...basicInfo,
          ...id3Data,
          ...mp3Info,
          extractionMethod: 'ManualID3Reader',
          extractionSuccess: Object.keys(id3Data).length > 0 || mp3Info.duration > 0
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => {
      reject(error);
    };
    
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parse ID3 tags manually from a Uint8Array
 * Similar to how the id3 Dart library approaches it
 */
function parseID3Tags(data: Uint8Array): Record<string, any> {
  const result: Record<string, any> = {};
  
  // Check for ID3v2 header
  if (data.length > 10 && 
      data[0] === 0x49 && data[1] === 0x44 && data[2] === 0x33) { // "ID3"
    
    // ID3v2 header found
    const id3v2 = parseID3v2(data);
    Object.assign(result, id3v2);
  }
  
  // Check for ID3v1 tag (at the end of the file)
  if (data.length > 128) {
    const tagOffset = data.length - 128;
    if (data[tagOffset] === 0x54 && data[tagOffset + 1] === 0x41 && data[tagOffset + 2] === 0x47) { // "TAG"
      const id3v1 = parseID3v1(data, tagOffset);
      
      // Only use ID3v1 values if not already set by ID3v2
      Object.keys(id3v1).forEach(key => {
        if (!result[key] && id3v1[key]) {
          result[key] = id3v1[key];
        }
      });
    }
  }
  
  return result;
}

/**
 * Basic ID3v2 tag parser
 * This is a simplified version of what the id3 Dart library does
 */
function parseID3v2(data: Uint8Array): Record<string, any> {
  const result: Record<string, any> = {
    id3v2Tags: {}
  };
  
  try {
    // Extract ID3v2 version
    const version = data[3];
    const revision = data[4];
    
    // Calculate tag size (excluding header)
    // ID3v2 size is stored as 4 synchsafe integers (7 bits each)
    const size = ((data[6] & 0x7f) << 21) | 
                 ((data[7] & 0x7f) << 14) | 
                 ((data[8] & 0x7f) << 7) | 
                 (data[9] & 0x7f);
    
    result.id3Version = `2.${version}.${revision}`;
    
    // If we have flags, process them
    const flags = data[5];
    const hasExtendedHeader = (flags & 0x40) !== 0;
    
    // Skip the 10-byte header
    let position = 10;
    
    // Skip extended header if present
    if (hasExtendedHeader && version >= 3) {
      // Extended header size is 4 bytes for v2.3 and v2.4
      const extHeaderSize = 
        version === 4 ? 
          ((data[position] & 0x7f) << 21) | 
          ((data[position+1] & 0x7f) << 14) | 
          ((data[position+2] & 0x7f) << 7) | 
          (data[position+3] & 0x7f) :
          (data[position] << 24) | 
          (data[position+1] << 16) | 
          (data[position+2] << 8) | 
          data[position+3];
      
      position += extHeaderSize;
    }
    
    // Read frames until we reach the end of the tag
    while (position < size + 10 && position + 10 < data.length) {
      // Check if we've reached padding (0x00 bytes)
      if (data[position] === 0) break;
      
      // Parse frame
      const frameResult = parseID3v2Frame(data, position, version);
      if (frameResult) {
        const { frameHeader, nextPosition } = frameResult;
        
        if (frameHeader.id && frameHeader.id !== '\u0000\u0000\u0000\u0000') {
          // Store in both id3v2Tags and at the root for common fields
          result.id3v2Tags[frameHeader.id] = frameHeader.value;
          
          // Map common fields to the root
          mapCommonField(result, frameHeader.id, frameHeader.value);
        }
        
        position = nextPosition;
      } else {
        // If we can't parse the frame, move to the next byte
        position++;
      }
    }
    
  } catch (error) {
    console.error("Error parsing ID3v2 tags:", error);
  }
  
  return result;
}

/**
 * Parse an ID3v2 frame
 */
function parseID3v2Frame(data: Uint8Array, position: number, version: number): any {
  try {
    // Make sure we have enough data
    if (position + 10 >= data.length) return null;
    
    // Frame ID is 4 characters (4 bytes)
    let frameId = '';
    for (let i = 0; i < 4; i++) {
      // Skip non-printable characters
      if (data[position + i] >= 32 && data[position + i] < 127) {
        frameId += String.fromCharCode(data[position + i]);
      }
    }
    
    // Frame size
    let frameSize = 0;
    if (version >= 4) {
      // ID3v2.4 uses synchsafe integers
      frameSize = ((data[position+4] & 0x7f) << 21) | 
                  ((data[position+5] & 0x7f) << 14) | 
                  ((data[position+6] & 0x7f) << 7) | 
                  (data[position+7] & 0x7f);
    } else {
      // ID3v2.3 and earlier use regular integers
      frameSize = (data[position+4] << 24) | 
                  (data[position+5] << 16) | 
                  (data[position+6] << 8) | 
                  data[position+7];
    }
    
    // Sanity check on frame size
    if (frameSize <= 0 || frameSize > 1024 * 1024) {
      return null; // Invalid frame size
    }
    
    // Frame flags are 2 bytes
    const frameFlags = (data[position+8] << 8) | data[position+9];
    
    // Frame header is 10 bytes
    const frameDataStart = position + 10;
    const frameDataEnd = frameDataStart + frameSize;
    
    // Make sure we don't try to read beyond the file
    if (frameDataEnd > data.length) {
      return null;
    }
    
    // Extract frame data
    const frameData = data.slice(frameDataStart, frameDataEnd);
    
    // Parse the frame value based on the frame ID
    let frameValue = parseFrameValue(frameId, frameData);
    
    return {
      frameHeader: {
        id: frameId,
        size: frameSize,
        flags: frameFlags,
        value: frameValue
      },
      nextPosition: frameDataEnd
    };
  } catch (error) {
    console.error("Error parsing ID3v2 frame:", error);
    return null;
  }
}

/**
 * Parse the value of an ID3v2 frame based on its ID
 */
function parseFrameValue(frameId: string, frameData: Uint8Array): any {
  // Text information frames
  if (frameId.startsWith('T')) {
    // First byte is text encoding
    const encoding = frameData[0];
    
    // Rest is the text, handle different encodings
    let value = '';
    if (encoding === 0) {
      // ISO-8859-1
      for (let i = 1; i < frameData.length; i++) {
        if (frameData[i] !== 0) { // Skip null bytes
          value += String.fromCharCode(frameData[i]);
        }
      }
    } else {
      // UTF-16 or UTF-8, use TextDecoder
      try {
        if (encoding === 1 || encoding === 2) {
          // UTF-16
          const decoder = new TextDecoder('utf-16');
          value = decoder.decode(frameData.slice(1));
        } else {
          // UTF-8
          const decoder = new TextDecoder('utf-8');
          value = decoder.decode(frameData.slice(1));
        }
        // Remove any null termination
        value = value.replace(/\0/g, '');
      } catch (e) {
        // Fallback to simple ASCII
        for (let i = 1; i < frameData.length; i++) {
          if (frameData[i] !== 0) { // Skip null bytes
            value += String.fromCharCode(frameData[i]);
          }
        }
      }
    }
    
    return value.trim();
  }
  
  // Comment frames (COMM)
  if (frameId === 'COMM') {
    // Comments are complex, simplify for now
    const encoding = frameData[0];
    
    // Skip language (3 bytes) and description (variable)
    let position = 4;
    while (position < frameData.length && frameData[position] !== 0) {
      position++;
    }
    position++; // Skip the null terminator
    
    // Rest is the comment text
    let comment = '';
    if (encoding === 0) {
      // ISO-8859-1
      for (let i = position; i < frameData.length; i++) {
        if (frameData[i] !== 0) { // Skip null bytes
          comment += String.fromCharCode(frameData[i]);
        }
      }
    } else {
      // For simplicity, treat as UTF-8
      try {
        const decoder = new TextDecoder('utf-8');
        comment = decoder.decode(frameData.slice(position));
        comment = comment.replace(/\0/g, '');
      } catch (e) {
        // Fallback
        for (let i = position; i < frameData.length; i++) {
          if (frameData[i] !== 0) { // Skip null bytes
            comment += String.fromCharCode(frameData[i]);
          }
        }
      }
    }
    
    return comment.trim();
  }
  
  // For other frame types, just return a placeholder
  return `[${frameId} data]`;
}

/**
 * Map common ID3v2 frame IDs to root-level properties
 */
function mapCommonField(result: Record<string, any>, frameId: string, value: any) {
  // Common mappings
  const mappings: Record<string, string> = {
    'TIT2': 'title',
    'TPE1': 'artist',
    'TALB': 'album',
    'TYER': 'year',
    'TDAT': 'date',
    'TIME': 'time',
    'TRCK': 'trackNumber',
    'TCON': 'genre',
    'TCOP': 'copyright',
    'TCOM': 'composer',
    'TPUB': 'publisher',
    'TBPM': 'bpm',
    'COMM': 'comment'
  };
  
  if (mappings[frameId]) {
    result[mappings[frameId]] = value;
    
    // Special handling for track number (might include total tracks)
    if (frameId === 'TRCK' && typeof value === 'string' && value.includes('/')) {
      const parts = value.split('/');
      result.trackNumber = parseInt(parts[0], 10) || parts[0];
      result.totalTracks = parseInt(parts[1], 10) || parts[1];
    }
  }
}

/**
 * Parse ID3v1 tag
 */
function parseID3v1(data: Uint8Array, offset: number): Record<string, any> {
  const result: Record<string, any> = {};
  
  // ID3v1 has fixed positions for each field
  function extractString(start: number, length: number): string {
    let value = '';
    for (let i = 0; i < length; i++) {
      const char = data[offset + start + i];
      if (char === 0) break; // Stop at null terminator
      value += String.fromCharCode(char);
    }
    return value.trim();
  }
  
  // Extract ID3v1 fields
  result.title = extractString(3, 30);
  result.artist = extractString(33, 30);
  result.album = extractString(63, 30);
  result.year = extractString(93, 4);
  result.comment = extractString(97, 28);
  
  // Track number might be stored in the last 2 bytes of comment
  // if byte 125 is 0 and byte 126 is not 0
  if (data[offset + 125] === 0 && data[offset + 126] !== 0) {
    result.trackNumber = data[offset + 126];
  }
  
  // Genre is a single byte
  const genre = data[offset + 127];
  if (genre < ID3V1_GENRES.length) {
    result.genre = ID3V1_GENRES[genre];
  }
  
  return result;
}

/**
 * Standard ID3v1 genres
 */
const ID3V1_GENRES = [
  'Blues', 'Classic Rock', 'Country', 'Dance', 'Disco', 'Funk', 'Grunge', 'Hip-Hop',
  'Jazz', 'Metal', 'New Age', 'Oldies', 'Other', 'Pop', 'R&B', 'Rap', 'Reggae', 'Rock',
  'Techno', 'Industrial', 'Alternative', 'Ska', 'Death Metal', 'Pranks', 'Soundtrack',
  'Euro-Techno', 'Ambient', 'Trip-Hop', 'Vocal', 'Jazz+Funk', 'Fusion', 'Trance',
  'Classical', 'Instrumental', 'Acid', 'House', 'Game', 'Sound Clip', 'Gospel', 'Noise',
  'Alternative Rock', 'Bass', 'Soul', 'Punk', 'Space', 'Meditative', 'Instrumental Pop',
  'Instrumental Rock', 'Ethnic', 'Gothic', 'Darkwave', 'Techno-Industrial', 'Electronic',
  'Pop-Folk', 'Eurodance', 'Dream', 'Southern Rock', 'Comedy', 'Cult', 'Gangsta',
  'Top 40', 'Christian Rap', 'Pop/Funk', 'Jungle', 'Native US', 'Cabaret', 'New Wave',
  'Psychedelic', 'Rave', 'Showtunes', 'Trailer', 'Lo-Fi', 'Tribal', 'Acid Punk',
  'Acid Jazz', 'Polka', 'Retro', 'Musical', 'Rock & Roll', 'Hard Rock', 'Folk',
  'Folk-Rock', 'National Folk', 'Swing', 'Fast Fusion', 'Bebob', 'Latin', 'Revival',
  'Celtic', 'Bluegrass', 'Avantgarde', 'Gothic Rock', 'Progressive Rock', 'Psychedelic Rock',
  'Symphonic Rock', 'Slow Rock', 'Big Band', 'Chorus', 'Easy Listening', 'Acoustic',
  'Humour', 'Speech', 'Chanson', 'Opera', 'Chamber Music', 'Sonata', 'Symphony',
  'Booty Bass', 'Primus', 'Porn Groove', 'Satire', 'Slow Jam', 'Club', 'Tango',
  'Samba', 'Folklore', 'Ballad', 'Power Ballad', 'Rhythmic Soul', 'Freestyle',
  'Duet', 'Punk Rock', 'Drum Solo', 'A Cappella', 'Euro-House', 'Dance Hall',
  'Goa', 'Drum & Bass', 'Club-House', 'Hardcore', 'Terror', 'Indie', 'BritPop',
  'Negerpunk', 'Polsk Punk', 'Beat', 'Christian Gangsta Rap', 'Heavy Metal', 'Black Metal',
  'Crossover', 'Contemporary Christian', 'Christian Rock', 'Merengue', 'Salsa',
  'Thrash Metal', 'Anime', 'Jpop', 'Synthpop'
];

/**
 * Very basic MP3 frame detection to estimate duration
 */
function detectMP3Frames(data: Uint8Array): { duration: number, audioBitrate?: number } {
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
    let audioBitrate = frameCount > 0 ? Math.round(totalBitrate / frameCount) : undefined;
    
    return { duration, audioBitrate };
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
