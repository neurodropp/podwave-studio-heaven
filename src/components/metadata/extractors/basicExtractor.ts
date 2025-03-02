
/**
 * Basic audio metadata extraction using the Audio element
 */

/**
 * Extract basic metadata using the Audio element as a fallback
 */
export async function extractBasicMetadataWithAudioElement(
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
        primaryError: originalError instanceof Error ? originalError.message : String(originalError),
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
        primaryError: originalError instanceof Error ? originalError.message : String(originalError),
      });
    });
    
    // Set source and trigger load
    audio.src = objectUrl;
    audio.load();
  });
}
