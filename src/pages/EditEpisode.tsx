
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UUID_REGEX } from "@/lib/utils";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useEffect } from "react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  episodeNumber: z.number().min(1, "Episode number is required"),
  seasonNumber: z.number().optional(),
  type: z.enum(["full", "trailer", "bonus"]),
  explicit: z.enum(["true", "false"]).default("false"),
  audioUrl: z.string().min(1, "Audio file is required"),
  imageUrl: z.string().optional(),
  publishDate: z.string(), // Changed from z.date() to z.string()
});

type FormValues = z.infer<typeof formSchema>;

const EditEpisode = () => {
  const { id, episodeId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Validate UUID format
  const isValidPodcastId = id && UUID_REGEX.test(id);
  const isValidEpisodeId = episodeId && UUID_REGEX.test(episodeId);

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ["episode", episodeId],
    queryFn: async () => {
      if (!isValidEpisodeId) {
        throw new Error("Invalid episode ID format");
      }

      const { data, error } = await supabase
        .from("episodes")
        .select("*")
        .eq("id", episodeId)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Episode not found");

      return data;
    },
    enabled: !!episodeId && isValidEpisodeId,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      episodeNumber: 1,
      seasonNumber: undefined,
      type: "full",
      explicit: "false",
      audioUrl: "",
      imageUrl: "",
      publishDate: new Date().toISOString(), // Changed to string format
    },
  });

  // Set form values when episode data is loaded
  useEffect(() => {
    if (episode) {
      form.reset({
        title: episode.title,
        description: episode.description,
        episodeNumber: episode.episode_number,
        seasonNumber: episode.season_number,
        type: episode.type,
        explicit: episode.explicit ? "true" : "false",
        audioUrl: episode.audio_url,
        imageUrl: episode.image_url || "",
        publishDate: new Date(episode.publish_date).toISOString(),
      });
    }
  }, [episode, form]);

  // Save episode mutation
  const updateEpisodeMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (!isValidEpisodeId) {
        throw new Error("Invalid episode ID");
      }

      const episodeData = {
        title: values.title,
        description: values.description,
        episode_number: values.episodeNumber,
        season_number: values.seasonNumber,
        type: values.type,
        explicit: values.explicit === 'true',
        audio_url: values.audioUrl,
        image_url: values.imageUrl,
        publish_date: values.publishDate,
      };

      const { data, error } = await supabase
        .from('episodes')
        .update(episodeData)
        .eq('id', episodeId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Episode updated successfully!",
      });
      navigate(`/podcast/${id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update episode. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: FormValues) => {
    updateEpisodeMutation.mutate(values);
  };

  if (!isValidPodcastId || !isValidEpisodeId) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid ID Format</h1>
          <p className="text-gray-600 mb-6">The podcast or episode ID format is invalid.</p>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="link"
            className="text-blue-600 hover:text-blue-800"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Episode</h1>
          <p className="text-gray-600 mb-6">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="link"
            className="text-blue-600 hover:text-blue-800"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(`/podcast/${id}`)}
            className="p-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold">Edit Episode</h1>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
              <div className="space-y-8">
                <EpisodeBasicInfo form={form} />
                <EpisodeMetadata form={form} />
              </div>
              <div>
                <EpisodeMediaUpload form={form} />
              </div>
            </div>
            
            <div className="flex justify-end gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/podcast/${id}`)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={updateEpisodeMutation.isPending || !form.formState.isDirty}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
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
