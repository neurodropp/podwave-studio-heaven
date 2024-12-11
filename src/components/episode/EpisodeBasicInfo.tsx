import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { EpisodePublishDateTime } from "./EpisodePublishDateTime";

interface EpisodeBasicInfoProps {
  form: UseFormReturn<EpisodeFormValues>;
}

export function EpisodeBasicInfo({ form }: EpisodeBasicInfoProps) {
  const navigate = useNavigate();

  const { data: podcasts, isLoading } = useQuery({
    queryKey: ['user-podcasts'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return [];

      const { data: userPublishers } = await supabase
        .from('publishers')
        .select('id')
        .eq('user_id', session.user.id);

      if (!userPublishers?.length) return [];

      const publisherIds = userPublishers.map(pub => pub.id);

      const { data: podcasts } = await supabase
        .from('podcasts')
        .select('id, title')
        .in('publisher_id', publisherIds);

      return podcasts || [];
    }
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
                {isLoading ? (
                  <SelectItem value="loading" disabled>Loading podcasts...</SelectItem>
                ) : podcasts && podcasts.length > 0 ? (
                  podcasts.map((podcast) => (
                    <SelectItem key={podcast.id} value={podcast.id}>
                      {podcast.title}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem 
                    value="create-new" 
                    className="text-blue-600 font-medium cursor-pointer hover:text-blue-800"
                    onClick={() => navigate('/new-podcast')}
                  >
                    Create your first podcast
                  </SelectItem>
                )}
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

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="episodeNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Episode Number</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min="1" 
                  step="1"
                  onChange={e => field.onChange(parseInt(e.target.value))}
                  value={field.value}
                />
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
                <Input 
                  type="number" 
                  min="1" 
                  step="1"
                  onChange={e => field.onChange(parseInt(e.target.value))}
                  value={field.value}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <EpisodePublishDateTime form={form} />
    </div>
  );
}