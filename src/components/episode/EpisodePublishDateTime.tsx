
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";

interface EpisodePublishDateTimeProps {
  form: UseFormReturn<EpisodeFormValues>;
}

export function EpisodePublishDateTime({ form }: EpisodePublishDateTimeProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="publishDate"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Publish Date</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "pl-3 text-left font-normal",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value ? (
                      format(new Date(field.value), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ? new Date(field.value) : undefined}
                  onSelect={(date) => {
                    if (date) {
                      const currentValue = field.value ? new Date(field.value) : new Date();
                      const newDate = new Date(date);
                      newDate.setHours(currentValue.getHours());
                      newDate.setMinutes(currentValue.getMinutes());
                      field.onChange(newDate.toISOString());
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="publishDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Publish Time</FormLabel>
            <FormControl>
              <Input
                type="time"
                onChange={(e) => {
                  const [hours, minutes] = e.target.value.split(':').map(Number);
                  const currentDate = field.value 
                    ? new Date(field.value)
                    : new Date();
                  currentDate.setHours(hours);
                  currentDate.setMinutes(minutes);
                  form.setValue('publishDate', currentDate.toISOString());
                }}
                value={field.value ? format(new Date(field.value), 'HH:mm') : '00:00'}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
