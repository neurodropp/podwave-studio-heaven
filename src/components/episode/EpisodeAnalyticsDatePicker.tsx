import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

interface EpisodeAnalyticsDatePickerProps {
  timeRange: 'week' | '30days' | '3months' | 'all' | 'custom';
  setTimeRange: (range: 'week' | '30days' | '3months' | 'all' | 'custom') => void;
  dateRange: DateRange | undefined;
  setDateRange: (range: DateRange | undefined) => void;
}

export function EpisodeAnalyticsDatePicker({ 
  timeRange, 
  setTimeRange, 
  dateRange, 
  setDateRange 
}: EpisodeAnalyticsDatePickerProps) {
  return (
    <div className="flex gap-2 items-center">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={timeRange === 'custom' ? 'default' : 'outline'}
            className={cn(
              "justify-start text-left font-normal",
              !dateRange && "text-muted-foreground"
            )}
            size="sm"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {format(dateRange.from, "LLL dd, y")} -{" "}
                  {format(dateRange.to, "LLL dd, y")}
                </>
              ) : (
                format(dateRange.from, "LLL dd, y")
              )
            ) : (
              <span>Custom Range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={dateRange?.from}
            selected={dateRange}
            onSelect={(range) => {
              setDateRange(range);
              if (range?.from && range?.to) {
                setTimeRange('custom');
              }
            }}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
      <Button 
        variant={timeRange === 'week' ? 'default' : 'outline'} 
        onClick={() => setTimeRange('week')}
        size="sm"
      >
        Last Week
      </Button>
      <Button 
        variant={timeRange === '30days' ? 'default' : 'outline'} 
        onClick={() => setTimeRange('30days')}
        size="sm"
      >
        Last 30 Days
      </Button>
      <Button 
        variant={timeRange === '3months' ? 'default' : 'outline'} 
        onClick={() => setTimeRange('3months')}
        size="sm"
      >
        Last 3 Months
      </Button>
      <Button 
        variant={timeRange === 'all' ? 'default' : 'outline'} 
        onClick={() => setTimeRange('all')}
        size="sm"
      >
        All Time
      </Button>
    </div>
  );
}