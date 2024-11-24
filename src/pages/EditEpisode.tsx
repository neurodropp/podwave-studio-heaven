import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { episodeSchema, type EpisodeFormValues } from "@/types/podcast";
import { supabase } from "@/integrations/supabase/client";

const EditEpisode = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: episode, isLoading } = useQuery({
    queryKey: ["episode", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      // Transform the data to match form values and ensure type is correctly cast
      return {
        ...data,
        explicit: data.explicit ? 'true' : 'false',
        podcastId: data.podcast_id,
        episodeNumber: data.episode_number,
        season: data.season_number,
        audioFile: data.audio_url,
        type: data.type as 'full' | 'trailer' | 'bonus',
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        publishDate: data.publish_date,
      };
    },
  });

  const updateEpisodeMutation = useMutation({
    mutationFn: async (values: EpisodeFormValues) => {
      const { data, error } = await supabase
        .from('episodes')
        .update({
          title: values.title,
          description: values.description,
          episode_number: values.episodeNumber,
          season_number: values.season,
          type: values.type,
          explicit: values.explicit === 'true',
          audio_url: values.audioFile,
          publish_date: values.publishDate || new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["episode", id] });
      toast({
        title: "Success",
        description: "Episode has been updated successfully!",
      });
      navigate(`/episode/${id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update episode. Please try again.",
        variant: "destructive",
      });
      console.error("Update error:", error);
    },
  });

  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    values: episode,
  });

  const onSubmit = async (values: EpisodeFormValues) => {
    updateEpisodeMutation.mutate(values);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/episode/${id}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Episode
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Episode</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your episode details below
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
                  Upload your episode audio file
                </p>
              </div>
              <EpisodeMediaUpload form={form} />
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

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/episode/${id}`)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={updateEpisodeMutation.isPending}
              >
                {updateEpisodeMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditEpisode;