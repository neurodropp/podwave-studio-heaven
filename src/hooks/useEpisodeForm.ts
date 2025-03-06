
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { episodeSchema } from "@/types/podcast";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import * as z from "zod";

export type EpisodeFormValues = z.infer<typeof episodeSchema>;

export function useEpisodeForm(initialValues?: Partial<EpisodeFormValues>, options?: { preventRedirect?: boolean }) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug } = params;
  
  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
      publishDate: new Date().toISOString(),
      publish_date: new Date().toISOString(),
      ...initialValues,
    },
    mode: "onChange",
  });

  console.log("Form state:", form.formState);

  const createEpisodeMutation = useMutation({
    mutationFn: async (values: EpisodeFormValues) => {
      console.log("Starting mutation with values:", values);

      if (!values.audioFile && !values.audioUrl) {
        throw new Error("Audio file or URL is required");
      }

      if (!values.podcastId) {
        throw new Error("Podcast selection is required");
      }

      let publicUrl = values.audioUrl;
      
      if (values.audioFile) {
        console.log("About to upload file:", values.audioFile);
        
        const fileExt = values.audioFile.name.split('.').pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase
          .storage
          .from('episodes')
          .upload(fileName, values.audioFile);

        if (uploadError) {
          console.error("Upload error:", uploadError);
          throw uploadError;
        }

        console.log("File uploaded successfully:", uploadData);

        const { data: { publicUrl: newUrl } } = supabase
          .storage
          .from('episodes')
          .getPublicUrl(fileName);

        publicUrl = newUrl;
        console.log("Public URL generated:", publicUrl);
      }

      let publisherId = null;
      let podcastId = null;

      // Resolve publisher data
      if (publisherSlug) {
        const { data: publisherData } = await supabase
          .from('publishers')
          .select('id, slug')
          .eq('slug', publisherSlug)
          .single();

        if (publisherData && publisherData.id) {
          publisherId = publisherData.id;
        }
      }

      // Resolve podcast data
      if (publisherId && podcastSlug) {
        const { data: podcastData } = await supabase
          .from('podcasts')
          .select('id, slug')
          .eq('publisher_id', publisherId)
          .eq('slug', podcastSlug)
          .single();

        if (podcastData && podcastData.id) {
          podcastId = podcastData.id;
        }
      }

      const episodeData = {
        podcast_id: values.podcastId,
        title: values.title,
        description: values.description,
        episode_number: values.episodeNumber,
        season_number: values.season,
        type: values.type,
        explicit: values.explicit === 'true',
        audio_url: publicUrl,
        image_url: values.imageUrl,
        duration: values.duration || 0,
        publish_date: values.publishDate || new Date().toISOString(),
        host: values.host,
        editor: values.editor,
        producer: values.producer,
        guest: values.guest,
        sound_designer: values.sound_designer,
        sound_engineer: values.sound_engineer,
        scriptwriter: values.scriptwriter,
      };

      console.log("Episode data to insert:", episodeData);

      if (values.id) {
        const { data, error } = await supabase
          .from('episodes')
          .update(episodeData)
          .eq('id', values.id)
          .select()
          .single();

        if (error) {
          console.error("Update error:", error);
          throw error;
        }

        console.log("Episode updated successfully:", data);
        return data;
      } else {
        const { data, error } = await supabase
          .from('episodes')
          .insert(episodeData)
          .select()
          .single();

        if (error) {
          console.error("Insert error:", error);
          throw error;
        }

        console.log("Episode created successfully:", data);
        return data;
      }
    },
    onSuccess: async (data, variables) => {
      toast({
        title: "Success",
        description: data.id ? "Your episode has been updated successfully!" : "Your episode has been created successfully!",
      });
      
      if (!options?.preventRedirect) {
        let redirectUrl = `/episode/${data.id}`;
        
        if (publisherSlug && podcastSlug && data.slug) {
          redirectUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${data.slug}`;
        } else if (data.podcast_id) {
          try {
            const { data: podcastData, error } = await supabase
              .from('podcasts')
              .select(`
                slug,
                publisher:publishers (
                  slug
                )
              `)
              .eq('id', data.podcast_id)
              .single();
              
            if (error) {
              console.error("Error fetching podcast data:", error);
              throw error;
            }
            
            // Fixed the type error by correctly accessing the publisher object
            // The publisher is returned as an object with a slug property,
            // not as an array
            let publisherSlug = null;
            let podcastSlug = podcastData?.slug;
            
            // Check if publisher exists and extract the slug safely
            if (podcastData?.publisher) {
              // The publisher data might be structured differently based on the query
              // Handle both object and array possibilities
              const publisherData = podcastData.publisher;
              if (Array.isArray(publisherData)) {
                // If it's an array, get the first element's slug
                publisherSlug = publisherData.length > 0 ? publisherData[0].slug : null;
              } else {
                // If it's an object, get the slug directly
                publisherSlug = (publisherData as { slug?: string })?.slug || null;
              }
            }
            
            if (publisherSlug && podcastSlug && data.slug) {
              redirectUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${data.slug}`;
            } else {
              redirectUrl = `/podcast/${data.podcast_id}/episode/${data.id}`;
            }
          } catch (error) {
            console.error("Error with redirect:", error);
            redirectUrl = `/podcast/${data.podcast_id}/episode/${data.id}`;
          }
        }
        
        navigate(redirectUrl);
      }
    },
    onError: (error: Error) => {
      console.error("Mutation error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save episode. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (values: EpisodeFormValues) => {
    console.log("Submit function called with values:", values);
    try {
      createEpisodeMutation.mutate(values);
    } catch (error) {
      console.error("Error in form submission:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    }
  };

  return {
    form,
    onSubmit,
    isPending: createEpisodeMutation.isPending
  };
}
