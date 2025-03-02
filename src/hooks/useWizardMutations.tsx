
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeFormValues } from "@/hooks/useWizardState";

export function useWizardMutations({
  onPublisherSuccess,
  onEpisodeSuccess
}: {
  onPublisherSuccess: (data: any) => void;
  onEpisodeSuccess: (data: any) => void;
}) {
  const { toast } = useToast();

  const createPublisherMutation = useMutation({
    mutationFn: async (values: any) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('publishers')
        .insert({
          name: values.name,
          description: values.description,
          website: values.website,
          email: values.email,
          user_id: user.id,
          logo_url: values.logo,
          profile_image_url: values.profileImage,
          contact_links: values.contactLinks || [],
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: "Publisher created successfully!",
      });
      onPublisherSuccess(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create publisher",
        variant: "destructive",
      });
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
      onEpisodeSuccess(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create episode. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    createPublisherMutation,
    createEpisodeMutation
  };
}
