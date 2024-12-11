/**
 * Checks if a publish date is in the past
 * @param publishDate - The publish date to check
 * @returns boolean indicating if the date is in the past
 */
export const isPublishDateInPast = (publishDate: string | Date | null): boolean => {
  if (!publishDate) return false;
  
  try {
    const date = new Date(publishDate);
    // Check if the date is valid
    if (isNaN(date.getTime())) return false;
    
    const now = new Date();
    return date <= now;
  } catch (error) {
    console.error('Error parsing publish date:', error);
    return false;
  }
};

/**
 * Filters an array of episodes to only include those with publish dates in the past
 * @param episodes - Array of episodes to filter
 * @returns filtered array of episodes
 */
export const filterPublishedEpisodes = <T extends { publish_date: string }>(episodes: T[] | null | undefined): T[] => {
  if (!episodes) return [];
  return episodes.filter(episode => isPublishDateInPast(episode.publish_date));
};