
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

/**
 * Filters data based on a specified time range or custom date range
 * @param data - Array of data points to filter
 * @param timeRange - Time range to filter by
 * @param dateRange - Optional custom date range
 * @param dateField - Name of the date field in data objects (default: 'date')
 * @returns filtered array of data points
 */
export const getFilteredDataByDateRange = (
  data: any[],
  timeRange: TimeRange,
  dateRange?: DateRange,
  dateField: string = 'date'
) => {
  if (!data.length) return [];
  
  const today = startOfDay(new Date());
  const yesterday = subDays(today, 1);
  
  if (timeRange === 'custom' && dateRange?.from && dateRange?.to) {
    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return isWithinInterval(itemDate, { start: dateRange.from!, end: dateRange.to! });
    });
  }

  let startDate;
  switch (timeRange) {
    case 'week':
      startDate = subDays(yesterday, 6);
      break;
    case '30days':
      startDate = subDays(today, 30);
      break;
    case '3months':
      startDate = subMonths(today, 3);
      break;
    default:
      return data;
  }

  return data.filter(item => {
    const itemDate = new Date(item[dateField]);
    return itemDate >= startDate && itemDate <= yesterday;
  });
};
