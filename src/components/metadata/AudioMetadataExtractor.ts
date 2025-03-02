
import * as musicMetadata from 'music-metadata-browser';

/**
 * Extract metadata from an audio file
 * @param file The audio file to extract metadata from
 * @returns A promise that resolves to an object containing the extracted metadata
 */
export async function extractAudioMetadata(file: File): Promise<Record<string, any>> {
  try {
    // Parse the audio file
    const metadata = await musicMetadata.parseBlob(file);
    console.log("Raw metadata:", metadata);
    
    const { common, format, native } = metadata;
    
    // Get all ID3 tags from different versions
    const id3v24 = native['ID3v2.4'] || [];
    const id3v23 = native['ID3v2.3'] || [];
    const id3v22 = native['ID3v2.2'] || [];
    const id3v1 = native['ID3v1'] || [];
    
    // Combine all ID3 tags for easier access
    const allTags = [...id3v24, ...id3v23, ...id3v22, ...id3v1];
    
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
      const bpmTag = allTags.find(tag => tag.id === 'TBPM');
      if (bpmTag && bpmTag.value) {
        const bpm = parseFloat(bpmTag.value);
        return isNaN(bpm) ? undefined : bpm;
      }
      return common.bpm;
    };
    
    // Get encoder information
    const getEncodedBy = () => {
      const encodedByTag = allTags.find(tag => tag.id === 'TENC');
      return encodedByTag ? encodedByTag.value : undefined;
    };
    
    const getEncoderSettings = () => {
      const encoderTag = allTags.find(tag => tag.id === 'TSSE');
      return encoderTag ? encoderTag.value : undefined;
    };
    
    // Get publisher information
    const getPublisher = () => {
      const publisherTag = allTags.find(tag => tag.id === 'TPUB');
      return publisherTag ? publisherTag.value : common.label?.[0];
    };
    
    // Get lyrics if available
    const getLyrics = () => {
      const lyricsTag = allTags.find(tag => tag.id === 'USLT');
      return lyricsTag ? lyricsTag.value : undefined;
    };
    
    // Get comments
    const getComment = () => {
      if (common.comment && common.comment.length > 0) {
        return common.comment[0];
      }
      
      const commentTag = allTags.find(tag => tag.id === 'COMM');
      return commentTag ? commentTag.value : undefined;
    };
    
    // Create result object with all metadata
    const result = {
      // Basic metadata
      title: common.title,
      artist: common.artist,
      album: common.album,
      year: common.year,
      genre: common.genre?.[0],
      trackNumber: common.track.no,
      totalTracks: common.track.of,
      
      // Technical metadata
      duration: format.duration ? Math.round(format.duration) : undefined,
      audioBitrate: format.bitrate ? Math.round(format.bitrate / 1000) : undefined,
      sampleRate: format.sampleRate,
      channelMode,
      
      // Extended metadata
      composer: common.composer?.[0],
      publisher: getPublisher(),
      encodedBy: getEncodedBy(),
      encoderSettings: getEncoderSettings(),
      bpm: getBpm(),
      comment: getComment(),
      lyrics: getLyrics(),
      
      // Dates
      publishDate: publishDate ? publishDate : undefined,
      createDate: file.lastModified ? new Date(file.lastModified) : undefined,
      modifyDate: file.lastModified ? new Date(file.lastModified) : undefined,
      
      // Rights and copyright
      rights: common.copyright,
      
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
    };
    
    console.log("Processed metadata:", result);
    return result;
  } catch (error) {
    console.error("Error extracting metadata:", error);
    throw error;
  }
}
