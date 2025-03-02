
import * as musicMetadata from 'music-metadata-browser';
import * as audioMetadata from 'audio-metadata';

/**
 * Extract metadata from an audio file using multiple libraries for comprehensive ID3 tag extraction
 * @param file The audio file to extract metadata from
 * @returns A promise that resolves to an object containing the extracted metadata
 */
export async function extractAudioMetadata(file: File): Promise<Record<string, any>> {
  try {
    // Extract metadata using music-metadata-browser
    const metadata = await musicMetadata.parseBlob(file);
    console.log("Raw metadata from music-metadata:", metadata);
    
    const { common, format, native } = metadata;
    
    // Get all ID3 tags from different versions
    const id3v24 = native['ID3v2.4'] || [];
    const id3v23 = native['ID3v2.3'] || [];
    const id3v22 = native['ID3v2.2'] || [];
    const id3v1 = native['ID3v1'] || [];
    
    // Combine all ID3 tags for easier access
    const allTags = [...id3v24, ...id3v23, ...id3v22, ...id3v1];
    
    // Also extract metadata using audio-metadata library for better ID3 support
    const id3Metadata = await extractId3Metadata(file);
    console.log("Raw ID3 metadata from audio-metadata:", id3Metadata);
    
    // Extract channel mode
    let channelMode = 'Unknown';
    if (format.numberOfChannels === 1) {
      channelMode = 'Mono';
    } else if (format.numberOfChannels === 2) {
      channelMode = 'Stereo';
    } else if (format.numberOfChannels > 2) {
      channelMode = `${format.numberOfChannels} channels`;
    }
    
    // Find any date-like fields
    let publishDate = null;
    if (common.date) {
      publishDate = new Date(common.date);
    } else if (common.originaldate) {
      publishDate = new Date(common.originaldate);
    } else if (common.year) {
      publishDate = new Date(common.year, 0, 1); // January 1st of the year
    } else if (id3Metadata?.year) {
      publishDate = new Date(id3Metadata.year, 0, 1);
    }
    
    if (!publishDate || isNaN(publishDate.getTime())) {
      // Try to find date in ID3 tags
      const recordingTimeTag = allTags.find(tag => tag.id === 'TDRC' || tag.id === 'TYER');
      if (recordingTimeTag && recordingTimeTag.value) {
        publishDate = new Date(recordingTimeTag.value);
      }
    }
    
    // Get BPM if available
    const getBpm = () => {
      if (id3Metadata?.bpm) return parseFloat(id3Metadata.bpm);
      
      const bpmTag = allTags.find(tag => tag.id === 'TBPM');
      if (bpmTag && bpmTag.value) {
        const bpm = parseFloat(bpmTag.value);
        return isNaN(bpm) ? undefined : bpm;
      }
      return common.bpm;
    };
    
    // Get encoder information
    const getEncodedBy = () => {
      if (id3Metadata?.encodedBy) return id3Metadata.encodedBy;
      
      const encodedByTag = allTags.find(tag => tag.id === 'TENC');
      return encodedByTag ? encodedByTag.value : undefined;
    };
    
    const getEncoderSettings = () => {
      if (id3Metadata?.encodingTechnology) return id3Metadata.encodingTechnology;
      
      const encoderTag = allTags.find(tag => tag.id === 'TSSE');
      return encoderTag ? encoderTag.value : undefined;
    };
    
    // Get publisher information
    const getPublisher = () => {
      if (id3Metadata?.publisher) return id3Metadata.publisher;
      
      const publisherTag = allTags.find(tag => tag.id === 'TPUB');
      return publisherTag ? publisherTag.value : common.label?.[0];
    };
    
    // Get lyrics if available
    const getLyrics = () => {
      if (id3Metadata?.unsynchronizedLyrics) return id3Metadata.unsynchronizedLyrics;
      
      const lyricsTag = allTags.find(tag => tag.id === 'USLT');
      return lyricsTag ? lyricsTag.value : undefined;
    };
    
    // Get comments
    const getComment = () => {
      if (id3Metadata?.comments) {
        return Array.isArray(id3Metadata.comments) 
          ? id3Metadata.comments[0] 
          : id3Metadata.comments;
      }
      
      if (common.comment && common.comment.length > 0) {
        return common.comment[0];
      }
      
      const commentTag = allTags.find(tag => tag.id === 'COMM');
      return commentTag ? commentTag.value : undefined;
    };
    
    // Get composer
    const getComposer = () => {
      if (id3Metadata?.composer) return id3Metadata.composer;
      return common.composer?.[0];
    };
    
    // Get genre
    const getGenre = () => {
      if (id3Metadata?.genre) return id3Metadata.genre;
      return common.genre?.[0];
    };
    
    // Create result object with all metadata
    const result = {
      // Basic metadata
      title: id3Metadata?.title || common.title,
      artist: id3Metadata?.artist || common.artist,
      album: id3Metadata?.album || common.album,
      year: id3Metadata?.year || common.year,
      genre: getGenre(),
      trackNumber: id3Metadata?.trackNumber || common.track.no,
      totalTracks: id3Metadata?.totalTracks || common.track.of,
      
      // Technical metadata
      duration: format.duration ? Math.round(format.duration) : undefined,
      audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined,
      sampleRate: format.sampleRate,
      channelMode,
      
      // Extended metadata
      composer: getComposer(),
      publisher: getPublisher(),
      encodedBy: getEncodedBy(),
      encoderSettings: getEncoderSettings(),
      bpm: getBpm(),
      comment: getComment(),
      lyrics: getLyrics(),
      
      // ID3 specific fields
      contentGroupDescription: id3Metadata?.contentGroupDescription,
      subtitle: id3Metadata?.subtitle,
      initialKey: id3Metadata?.initialKey,
      language: id3Metadata?.language,
      mediaType: id3Metadata?.mediaType,
      originalTitle: id3Metadata?.originalTitle,
      originalArtist: id3Metadata?.originalArtist,
      originalAlbum: id3Metadata?.originalAlbum,
      originalFilename: id3Metadata?.originalFilename,
      
      // Dates
      publishDate: publishDate ? publishDate : undefined,
      createDate: file.lastModified ? new Date(file.lastModified) : undefined,
      modifyDate: file.lastModified ? new Date(file.lastModified) : undefined,
      
      // Rights and copyright
      rights: id3Metadata?.copyright || common.copyright,
      
      // File info
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      fileExtension: file.name.split('.').pop()?.toLowerCase(),
      
      // Raw data (for debugging)
      rawCommon: common,
      rawFormat: format,
      rawNative: native,
      rawTags: allTags,
      rawId3Metadata: id3Metadata,
    };
    
    console.log("Processed metadata:", result);
    return result;
  } catch (error) {
    console.error("Error extracting metadata:", error);
    throw error;
  }
}

/**
 * Extract ID3 metadata using the audio-metadata library
 * @param file The audio file to extract metadata from
 * @returns A promise that resolves to an object containing ID3 metadata
 */
async function extractId3Metadata(file: File): Promise<Record<string, any> | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      try {
        // The audio-metadata library expects an ArrayBuffer
        const arrayBuffer = e.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
          resolve(null);
          return;
        }
        
        // Convert to Uint8Array which is what audio-metadata expects
        const uint8Array = new Uint8Array(arrayBuffer);
        
        // Parse the ID3 tags
        const id3Data = audioMetadata.id3.read(uint8Array);
        console.log('ID3 data from audio-metadata:', id3Data);
        
        // Extract the relevant fields
        const metadata: Record<string, any> = {};
        
        // ID3v1
        if (id3Data.v1) {
          metadata.title = id3Data.v1.title?.trim();
          metadata.artist = id3Data.v1.artist?.trim();
          metadata.album = id3Data.v1.album?.trim();
          metadata.year = id3Data.v1.year?.trim();
          metadata.comment = id3Data.v1.comment?.trim();
          metadata.trackNumber = id3Data.v1.trackNumber;
          metadata.genre = id3Data.v1.genre;
        }
        
        // ID3v2
        if (id3Data.v2) {
          const frames = id3Data.v2.frames || {};
          
          // Add in ID3v2 specific fields
          if (frames.TIT2) metadata.title = frames.TIT2.value;
          if (frames.TPE1) metadata.artist = Array.isArray(frames.TPE1.value) 
            ? frames.TPE1.value[0] : frames.TPE1.value;
          if (frames.TALB) metadata.album = frames.TALB.value;
          if (frames.TYER) metadata.year = frames.TYER.value;
          if (frames.COMM) metadata.comments = frames.COMM.value;
          if (frames.TRCK) {
            const trackInfo = frames.TRCK.value.split('/');
            metadata.trackNumber = parseInt(trackInfo[0], 10);
            if (trackInfo.length > 1) metadata.totalTracks = parseInt(trackInfo[1], 10);
          }
          if (frames.TCON) metadata.genre = frames.TCON.value;
          
          // Additional ID3v2 fields
          if (frames.TCOM) metadata.composer = frames.TCOM.value;
          if (frames.TPUB) metadata.publisher = frames.TPUB.value;
          if (frames.TBPM) metadata.bpm = frames.TBPM.value;
          if (frames.TENC) metadata.encodedBy = frames.TENC.value;
          if (frames.TSSE) metadata.encodingTechnology = frames.TSSE.value;
          if (frames.TCOP) metadata.copyright = frames.TCOP.value;
          if (frames.TLAN) metadata.language = frames.TLAN.value;
          if (frames.TKEY) metadata.initialKey = frames.TKEY.value;
          if (frames.TOAL) metadata.originalAlbum = frames.TOAL.value;
          if (frames.TOPE) metadata.originalArtist = frames.TOPE.value;
          if (frames.TOFN) metadata.originalFilename = frames.TOFN.value;
          if (frames.TIT1) metadata.contentGroupDescription = frames.TIT1.value;
          if (frames.TIT3) metadata.subtitle = frames.TIT3.value;
          if (frames.TMED) metadata.mediaType = frames.TMED.value;
          if (frames.USLT) metadata.unsynchronizedLyrics = frames.USLT.value;
          
          // Process all frame data for comprehensive ID3v2 metadata extraction
          metadata.allFrames = Object.keys(frames).reduce((acc, key) => {
            acc[key] = frames[key].value;
            return acc;
          }, {} as Record<string, any>);
        }
        
        resolve(metadata);
      } catch (error) {
        console.error('Error parsing ID3 metadata:', error);
        // Don't reject, just return null so we can still use metadata from the other library
        resolve(null);
      }
    };
    
    reader.onerror = function() {
      console.error('Error reading file for ID3 extraction');
      resolve(null);
    };
    
    // Read the file as an ArrayBuffer
    reader.readAsArrayBuffer(file);
  });
}
