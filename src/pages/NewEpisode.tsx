import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeCoverArt } from "@/components/episode/EpisodeCoverArt";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { episodeSchema } from "@/types/podcast";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import * as z from "zod";

export type EpisodeFormValues = z.infer<typeof episodeSchema>;

const NewEpisode = () => {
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

  const { data: podcastData } = useQuery({
    queryKey: ['podcast', form.watch('podcastId')],
    queryFn: async () => {
      if (!form.watch('podcastId')) return null;
      
      const { data, error } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', form.watch('podcastId'))
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!form.watch('podcastId'),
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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Episode</h1>
          <p className="mt-1 text-sm text-gray-500">
            Fill in the details below to create your new episode
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Basic Information</h2>
                <p className="text-sm text-gray-500">
                  Enter the main details of your episode
                </p>
              </div>
              <EpisodeBasicInfo form={form} />
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Media</h2>
                <p className="text-sm text-gray-500">
                  Upload your episode audio file and cover art
                </p>
              </div>
              <div className="space-y-6">
                <EpisodeMediaUpload form={form} />
                <EpisodeCoverArt form={form} podcastId={form.watch('podcastId')} />
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Additional Information</h2>
                <p className="text-sm text-gray-500">
                  Add metadata to help listeners find your episode
                </p>
              </div>
              <EpisodeMetadata form={form} />
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Team & Credits</h2>
                <p className="text-sm text-gray-500">
                  Add information about the people involved in creating this episode
                </p>
              </div>
              <EpisodeTeamForm 
                form={form}
                inheritedValues={{
                  host: podcastData?.host,
                  editor: podcastData?.editor,
                  producer: podcastData?.producer,
                  sound_designer: podcastData?.sound_designer,
                  sound_engineer: podcastData?.sound_engineer,
                  scriptwriter: podcastData?.scriptwriter,
                }}
              />
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={createEpisodeMutation.isPending}
              >
                {createEpisodeMutation.isPending ? "Creating..." : "Create Episode"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewEpisode;
