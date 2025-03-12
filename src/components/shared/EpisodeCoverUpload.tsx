
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { ImageUpload } from "./ImageUpload";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface EpisodeCoverUploadProps {
  form: UseFormReturn<any>;
  podcastId?: string;
  description?: string;
}

export function EpisodeCoverUpload({ form, podcastId, description }: EpisodeCoverUploadProps) {
  // Query to get podcast cover art as fallback
  const { data: podcastCoverArt } = useQuery({
    queryKey: ["podcast-cover", podcastId],
    queryFn: async () => {
      if (!podcastId) return null;
      
      const { data, error } = await supabase
        .from('podcasts')
        .select('cover_image_url')
        .eq('id', podcastId)
        .single();
      
      if (error) throw error;
      return data?.cover_image_url;
    },
    enabled: !!podcastId,
  });

  return (
    <FormField
      control={form.control}
      name="image_url"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <ImageUpload
              value={field.value || podcastCoverArt}
              onChange={(url) => field.onChange(url)}
              bucketName="episodes"
              size="md"
              shape="square"
              fallbackImage={podcastCoverArt || undefined}
              acceptedFileTypes="image/jpeg,image/png,image/webp"
              maxFileSizeMB={2}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
