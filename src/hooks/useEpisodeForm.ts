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
      publish_date: new Date().toISOString(), // Add both date fields to prevent schema validation errors
      ...initialValues,
    },
    mode: "onChange", // validate on change for better UX feedback
  });

  console.log("Form state:", form.formState); // Helpful debugging log

  const createEpisodeMutation = useMutation({
    mutationFn: async (values: EpisodeFormValues) => {
      console.log("Starting mutation with values:", values); // Debug log
      
      if (!values.audioFile && !values.audioUrl) {
        throw new Error("Audio file or URL is required");
      }

      if (!values.podcastId) {
        throw new Error("Podcast selection is required");
      }

      // Only upload file if a new file is provided
      let publicUrl = values.audioUrl;
      
      if (values.audioFile) {
        console.log("About to upload file:", values.audioFile);
        
        const fileExt = values.audioFile.name.split('.').pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        
        // First create the storage bucket if it doesn't exist (will silently do nothing if exists)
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

      // If we have an episode ID, update instead of insert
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
      
      // Only navigate if preventRedirect option is not set to true
      if (!options?.preventRedirect) {
        // Try to get podcast and publisher information for slug-based navigation
        let redirectUrl = `/episode/${data.id}`;
        
        if (publisherSlug && podcastSlug && data.slug) {
          // If we have slugs in the URL params, use them for navigation
          redirectUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${data.slug}`;
        } else if (data.podcast_id) {
          // Try to get the slugs from the database
          const { data: podcastData } = await supabase
            .from('podcasts')
            .select('slug, publishers(slug)')
            .eq('id', data.podcast_id)
            .single();
            
          if (podcastData?.slug && podcastData.publishers?.slug) {
            redirectUrl = `/dashboard/${podcastData.publishers.slug}/${podcastData.slug}/${data.slug}`;
          } else {
            // Fallback to legacy URL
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
