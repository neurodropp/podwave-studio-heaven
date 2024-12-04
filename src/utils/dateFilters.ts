import { addDays, subDays, subMonths, startOfDay, isWithinInterval } from "date-fns";
import { DateRange } from "react-day-picker";

export type TimeRange = 'week' | '30days' | '3months' | 'all' | 'custom';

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