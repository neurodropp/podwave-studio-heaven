
/**
 * AudioMetadataExtractor - extracts metadata from audio files
 * This implementation is inspired by the id3 Dart library approach
 * (https://github.com/sanket143/id3) but implemented in JavaScript
 * for browser compatibility.
 */

// Import our extractors
import { extractWithMusicMetadata } from './extractors/musicMetadataExtractor';
import { extractWithManualID3Reader } from './extractors/manualID3Extractor';
import { extractBasicMetadataWithAudioElement } from './extractors/basicExtractor';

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
