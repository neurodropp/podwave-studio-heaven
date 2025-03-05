
import React from 'react';
import { Button } from "@/components/ui/button";
import { DateRange } from "react-day-picker";

interface EpisodeAnalyticsDatePickerProps {
  timeRange: string;
  setTimeRange: (range: React.SetStateAction<string>) => void;
  dateRange?: DateRange | undefined;
  setDateRange?: (range: React.SetStateAction<DateRange | undefined>) => void;
}

export const EpisodeAnalyticsDatePicker: React.FC<EpisodeAnalyticsDatePickerProps> = ({
  timeRange,
  setTimeRange,
}) => {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <Button 
        variant={timeRange === 'week' ? 'default' : 'outline'}
        onClick={() => setTimeRange('week')}
        size="sm"
      >
        Last 7 days
      </Button>
      <Button 
        variant={timeRange === '30days' ? 'default' : 'outline'}
        onClick={() => setTimeRange('30days')}
        size="sm"
      >
        Last 30 days
      </Button>
      <Button 
        variant={timeRange === '3months' ? 'default' : 'outline'}
        onClick={() => setTimeRange('3months')}
        size="sm"
      >
        Last 3 months
      </Button>
      <Button 
        variant={timeRange === 'all' ? 'default' : 'outline'}
        onClick={() => setTimeRange('all')}
        size="sm"
      >
        All time
      </Button>
    </div>
  );
};
