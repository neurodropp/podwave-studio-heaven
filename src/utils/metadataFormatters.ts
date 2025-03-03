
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

/**
 * Auto-fill episode form with metadata
 * Returns a list of fields that were auto-filled
 */
export function autoFillEpisodeData(metadata: Record<string, any>, form: any): string[] {
  const autoFilledFields = [];

  // Basic episode info
  if (metadata.title) {
    form.setValue('title', metadata.title);
    autoFilledFields.push('Title');
  }

  // Try to extract season number from album field
  if (metadata.album) {
    const seasonMatch = metadata.album.match(/season\s*(\d+)|s(\d+)/i);
    if (seasonMatch) {
      const seasonNumber = parseInt(seasonMatch[1] || seasonMatch[2], 10);
      if (!isNaN(seasonNumber)) {
        form.setValue('season', seasonNumber);
        autoFilledFields.push('Season');
      }
    }
  }

  // Use track number as episode number
  if (metadata.trackNumber) {
    form.setValue('episodeNumber', metadata.trackNumber);
    autoFilledFields.push('Episode Number');
  }

  // Set publish date if available
  if (metadata.publishDate || metadata.date) {
    const publishDate = metadata.publishDate || new Date(metadata.date);
    if (publishDate instanceof Date && !isNaN(publishDate.getTime())) {
      form.setValue('publishDate', publishDate.toISOString());
      form.setValue('publish_date', publishDate.toISOString());
      autoFilledFields.push('Publish Date');
    }
  }

  // Use artist as podcast name if podcast isn't already selected
  if (!form.getValues('podcastId') && metadata.artist) {
    autoFilledFields.push('Podcast (needs selection)');
  }

  // Use genre and comments for description
  let description = '';
  if (metadata.genre) {
    description += `Genre: ${metadata.genre}\n`;
  }
  if (metadata.comment) {
    description += metadata.comment;
  }
  if (description && !form.getValues('description')) {
    form.setValue('description', description.trim());
    autoFilledFields.push('Description');
  }

  // Set explicit flag if detected in metadata
  if (metadata.explicit !== undefined) {
    form.setValue('explicit', metadata.explicit ? 'true' : 'false');
    autoFilledFields.push('Content Rating');
  }

  // Use composer as host
  if (metadata.composer && !form.getValues('host')) {
    form.setValue('host', metadata.composer);
    autoFilledFields.push('Host');
  }

  // Add keywords from metadata tags if available
  if (metadata.keywords || metadata.genre) {
    const keywords = [metadata.keywords, metadata.genre].filter(Boolean).join(', ');
    if (keywords) {
      form.setValue('keywords', keywords);
      autoFilledFields.push('Keywords');
    }
  }

  return autoFilledFields;
}
