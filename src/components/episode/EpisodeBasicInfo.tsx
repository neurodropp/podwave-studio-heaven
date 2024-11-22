import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useQuery } from "@tanstack/react-query";

interface EpisodeBasicInfoProps {
  form: UseFormReturn<EpisodeFormValues>;
}

// Mock function to fetch podcasts - replace with actual API call
const fetchPodcasts = async () => {
  // This should be replaced with your actual API call
  return [
    { id: "1", title: "My First Podcast" },
    { id: "2", title: "Tech Talk" },
    { id: "3", title: "Daily News" },
  ];
};

export function EpisodeBasicInfo({ form }: EpisodeBasicInfoProps) {
  const { data: podcasts } = useQuery({
    queryKey: ['podcasts'],
    queryFn: fetchPodcasts,
  });

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="podcastId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Select Podcast</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select a podcast" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {podcasts?.map((podcast) => (
                  <SelectItem key={podcast.id} value={podcast.id}>
                    {podcast.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Episode Title</FormLabel>
            <FormControl>
              <Input placeholder="Enter episode title" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea
                placeholder="What is this episode about?"
                className="min-h-[120px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="episodeNumber"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Episode Number</FormLabel>
            <FormControl>
              <Input type="number" min="1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="season"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Season Number</FormLabel>
            <FormControl>
              <Input type="number" min="1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
