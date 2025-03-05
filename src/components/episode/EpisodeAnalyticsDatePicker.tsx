
import React from 'react';
import { Button } from "@/components/ui/button";

interface EpisodeAnalyticsDatePickerProps {
  timeRange: string;
  setTimeRange: (range: string) => void;
  dateRange?: { from?: Date; to?: Date };
  setDateRange?: (range: { from?: Date; to?: Date }) => void;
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
