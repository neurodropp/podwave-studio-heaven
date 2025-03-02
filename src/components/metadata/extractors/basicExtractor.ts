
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
      
      // Try to get audio context information if available
      let sampleRate = undefined;
      let channelMode = undefined;
      let encodingMode = undefined;
      
      try {
        // Create an AudioContext to get more technical information
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const audioContext = new AudioContext();
          sampleRate = audioContext.sampleRate;
          
          // Create a test source to check number of channels
          // This won't actually decode the file but might give us default values
          const source = audioContext.createBufferSource();
          const channelCount = source.channelCount || 2; // Default to stereo if unknown
          
          if (channelCount === 1) {
            channelMode = 'Mono';
          } else if (channelCount === 2) {
            channelMode = 'Stereo';
          } else if (channelCount > 2) {
            channelMode = `${channelCount} channels`;
          }
          
          // Clean up
          audioContext.close();
        }
      } catch (audioContextError) {
        console.warn("AudioContext extraction failed:", audioContextError);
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
      
      // Clean up
      URL.revokeObjectURL(objectUrl);
      
      resolve({
        ...basicInfo,
        duration,
        sampleRate,
        channelMode,
        mimeTypes: mimeTypes.length > 0 ? mimeTypes : undefined,
        encodingMode,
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
