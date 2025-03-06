
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { PodcastFormValues } from "@/types/podcast";
import { useNavigate } from "react-router-dom";

interface PodcastMutationParams extends PodcastFormValues {
  isWizardFlow?: boolean;
}

export const usePodcastMutation = (id?: string) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: PodcastMutationParams) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const podcastData = {
        publisher_id: values.publisherId,
        title: values.title,
        description: values.description,
        short_description: values.shortDescription,
        author: values.author,
        category: values.category,
        category_2: values.category_2 || null,
        category_3: values.category_3 || null,
        language: values.language,
        explicit: values.explicit === 'true',
        copyright: values.copyright,
        website: values.website,
        cover_image_url: values.coverImageUrl,
        updated_at: new Date().toISOString(),
      };

      let savedData;

      if (id) {
        const { data, error } = await supabase
          .from('podcasts')
          .update(podcastData)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        savedData = data;
      } else {
        const { data, error } = await supabase
          .from('podcasts')
          .insert({
            ...podcastData,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) throw error;
        savedData = data;
      }

      try {
        // Check if the bucket exists
        const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
        
        if (bucketsError) {
          console.error('Error checking buckets:', bucketsError);
          throw bucketsError;
        }
        
        const rssBucketExists = buckets.some(bucket => bucket.name === 'rss-feeds');
        
        if (!rssBucketExists) {
          // Bucket doesn't exist, create it first
          await supabase.functions.invoke('generate-static-rss', {
            body: { createBucket: true }
          });
        }
        
        const { data: publisherData } = await supabase
          .from('publishers')
          .select('slug')
          .eq('id', savedData.publisher_id)
          .single();

        if (savedData.slug && publisherData?.slug) {
          await supabase.functions.invoke('generate-static-rss', {
            body: {
              publisherSlug: publisherData.slug,
              podcastSlug: savedData.slug
            }
          });
        } else {
          await supabase.functions.invoke('generate-static-rss', {
            body: { podcastId: savedData.id }
          });
        }
      } catch (rssError) {
        console.error('Error generating RSS feed:', rssError);
        // We don't want to fail the whole operation just because RSS generation failed
        // So just log the error and continue
      }

      return savedData;
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["podcast", id] });
      toast({
        title: "Success",
        description: id ? "Podcast updated successfully!" : "Podcast created successfully!",
      });
      
      const isWizardFlow = variables.isWizardFlow === true;
      if (!isWizardFlow) {
        navigate(`/podcast/${data.id}`);
      }
      
      return data;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${id ? 'update' : 'create'} podcast`,
        variant: "destructive",
      });
      throw error;
    },
  });
};
