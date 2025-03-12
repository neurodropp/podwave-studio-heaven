
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { FileUpload } from "@/components/shared/FileUpload";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface EpisodeCoverArtProps {
  form: UseFormReturn<any>;
  podcastId?: string;
  publisherSlug?: string;
  podcastSlug?: string;
}

export function EpisodeCoverArt({ 
  form, 
  podcastId,
  publisherSlug: propPublisherSlug,
  podcastSlug: propPodcastSlug
}: EpisodeCoverArtProps) {
  // Query to get podcast cover art as fallback and get slugs if not provided
  const { data: podcastData } = useQuery({
    queryKey: ["podcast-details", podcastId],
    queryFn: async () => {
      if (!podcastId) return null;
      
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          cover_image_url,
          slug,
          title,
          publisher_id,
          publishers(slug, name)
        `)
        .eq('id', podcastId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!podcastId && (!propPublisherSlug || !propPodcastSlug),
  });

  // Get publisher and podcast slugs with fallbacks
  const publisherSlug = propPublisherSlug || 
                       (podcastData?.publishers && typeof podcastData.publishers === 'object' && 'slug' in podcastData.publishers 
                        ? podcastData.publishers.slug 
                        : null) ||
                       'new-publisher';
  
  const podcastSlug = propPodcastSlug || 
                     podcastData?.slug || 
                     'new-podcast';

  // Get episode slug or generate a temp one
  const episodeSlug = form.watch('slug') || 
                     form.watch('title')?.toLowerCase().replace(/\s+/g, '-') || 
                     'new-episode';

  return (
    <FormField
      control={form.control}
      name="image_url"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <FileUpload
              publisherSlug={publisherSlug}
              fileType="episode-image"
              podcastSlug={podcastSlug}
              episodeSlug={episodeSlug}
              currentUrl={value || podcastData?.cover_image_url}
              onFileChange={(url) => onChange(url)}
              previewSize="md"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
