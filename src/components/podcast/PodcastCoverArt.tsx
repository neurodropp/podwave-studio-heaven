
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { FileUpload } from "@/components/shared/FileUpload";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface PodcastCoverArtProps {
  form: UseFormReturn<any>;
  publisherSlug?: string;
}

export function PodcastCoverArt({ form, publisherSlug: propPublisherSlug }: PodcastCoverArtProps) {
  // Get publisher slug from props or query if we have the publisherId
  const publisherId = form.watch('publisherId');
  
  const { data: publisherData } = useQuery({
    queryKey: ['publisher', publisherId],
    queryFn: async () => {
      if (!publisherId) return null;
      
      const { data, error } = await supabase
        .from('publishers')
        .select('slug, name')
        .eq('id', publisherId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!publisherId && !propPublisherSlug,
  });

  // Use the provided publisher slug or get it from the query or generate a temp one
  const publisherSlug = propPublisherSlug || 
                       publisherData?.slug || 
                       (publisherData?.name ? publisherData.name.toLowerCase().replace(/\s+/g, '-') : null) || 
                       'new-publisher';

  // Get podcast slug or generate a temp one
  const podcastTitle = form.watch('title') || '';
  const podcastSlug = form.watch('slug') || 
                    podcastTitle.toLowerCase().replace(/\s+/g, '-') || 
                    'new-podcast';

  return (
    <FormField
      control={form.control}
      name="coverImageUrl"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <FileUpload
              publisherSlug={publisherSlug}
              fileType="podcast-cover"
              podcastSlug={podcastSlug}
              currentUrl={value}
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
