import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";

interface EpisodeMetadataProps {
  form: UseFormReturn<EpisodeFormValues>;
}

export function EpisodeMetadata({ form }: EpisodeMetadataProps) {
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Episode Type</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select episode type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="full">Full</SelectItem>
                <SelectItem value="trailer">Trailer</SelectItem>
                <SelectItem value="bonus">Bonus</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="explicit"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Content Rating</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select content rating" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="false">Clean</SelectItem>
                <SelectItem value="true">Explicit</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="keywords"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Keywords</FormLabel>
            <FormControl>
              <Input
                placeholder="Comma-separated keywords"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}