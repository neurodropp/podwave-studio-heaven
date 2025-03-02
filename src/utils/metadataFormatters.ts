
/**
 * Shared utility functions for formatting metadata values
 */

/**
 * Format duration from seconds to mm:ss format
 */
export function formatDuration(seconds?: number): string {
  if (!seconds && seconds !== 0) return 'Unknown';
  const mins = Math.floor(seconds / 60);
  const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Format file size from bytes to MB
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes) return 'Unknown';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Format date value to readable string
 */
export function formatDate(date: any): string {
  if (!date) return 'Unknown';
  
  if (date instanceof Date) {
    return date.toLocaleString();
  }
  
  return String(date);
}

/**
 * Get readable channel mode from number of channels
 */
export function getChannelMode(numberOfChannels?: number): string {
  if (!numberOfChannels) return 'Unknown';
  
  if (numberOfChannels === 1) {
    return 'Mono';
  } else if (numberOfChannels === 2) {
    return 'Stereo';
  } else if (numberOfChannels > 2) {
    return `${numberOfChannels} channels`;
  }
  
  return 'Unknown';
}

/**
 * Format sample rate to kHz
 */
export function formatSampleRate(sampleRate?: number): string {
  if (!sampleRate) return 'Unknown';
  return `${(sampleRate / 1000).toFixed(1)} kHz`;
}

