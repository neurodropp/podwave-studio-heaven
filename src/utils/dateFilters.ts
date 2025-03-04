import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";
import { DateRange } from "react-day-picker";

export type TimeRange = 'week' | '30days' | '3months' | 'all' | 'custom';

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
    if (isNaN(date.getTime())) {
      console.error('Invalid date format:', publishDate);
      return false;
    }
    
    const now = new Date();
    const isPast = date <= now;
    console.log(`Date check: ${date.toISOString()} <= ${now.toISOString()} = ${isPast}`);
    return isPast;
  } catch (error) {
    console.error('Error parsing publish date:', error, publishDate);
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
  console.log(`Filtering ${episodes.length} episodes for published ones...`);
  
  const filtered = episodes.filter(episode => {
    const isPast = isPublishDateInPast(episode.publish_date);
    console.log(`Episode (${typeof episode.publish_date}) ${episode.publish_date} is ${isPast ? 'published' : 'not published'}`);
    return isPast;
  });
  
  console.log(`Found ${filtered.length} published episodes out of ${episodes.length}`);
  return filtered;
};

/**
 * Filters data based on a specified time range or custom date range
 * @param data - Array of data points to filter
 * @param timeRange - Time range to filter by
 * @param dateRange - Optional custom date range
 * @param dateField - Name of the date field in data objects (default: 'date')
 * @returns filtered array of data points
 */
export function getFilteredDataByDateRange<T extends { date: string }>(
  data: T[],
  timeRange: TimeRange,
  dateRange?: { from?: Date; to?: Date },
  dateField: keyof T = 'date' as keyof T
): T[] {
  if (!data || data.length === 0) return [];

  const now = new Date();
  let from: Date | undefined;
  let to: Date | undefined;

  // Custom date range has priority
  if (timeRange === 'custom' && dateRange) {
    from = dateRange.from;
    to = dateRange.to;
  } else {
    // Apply predefined time ranges
    const ranges = {
      week: { from: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7), to: now },
      '30days': { from: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30), to: now },
      '3months': { from: new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()), to: now },
      all: { from: undefined, to: undefined },
    };

    from = ranges[timeRange].from;
    to = ranges[timeRange].to;
  }

  // If no time range filter is applied, return all data
  if (timeRange === 'all' && !dateRange) {
    return [...data].sort((a, b) => {
      const dateA = new Date(a[dateField] as string).getTime();
      const dateB = new Date(b[dateField] as string).getTime();
      return dateA - dateB;
    });
  }

  // Filter data based on date range
  return data.filter((item) => {
    const itemDate = new Date(item[dateField] as string);
    const isAfterFrom = !from || itemDate >= from;
    const isBeforeTo = !to || itemDate <= to;
    return isAfterFrom && isBeforeTo;
  }).sort((a, b) => {
    const dateA = new Date(a[dateField] as string).getTime();
    const dateB = new Date(b[dateField] as string).getTime();
    return dateA - dateB;
  });
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}
