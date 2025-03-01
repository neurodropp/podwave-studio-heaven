
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { episodeSchema } from "@/types/podcast";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import * as z from "zod";

export type EpisodeFormValues = z.infer<typeof episodeSchema>;

export function useEpisodeForm() {
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
      publishDate: new Date().toISOString(),
    },
  });

  const createEpisodeMutation = useMutation({
    mutationFn: async (values: EpisodeFormValues) => {
      if (!values.audioFile) {
        throw new Error("Audio file is required");
      }

      const fileExt = values.audioFile.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('episodes')
        .upload(fileName, values.audioFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase
        .storage
        .from('episodes')
        .getPublicUrl(fileName);

      const { data, error } = await supabase
        .from('episodes')
        .insert({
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
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: "Your episode has been created successfully!",
      });
      navigate(`/episode/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create episode. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (values: EpisodeFormValues) => {
    createEpisodeMutation.mutate(values);
  };

  return {
    form,
    onSubmit,
    isPending: createEpisodeMutation.isPending
  };
}
