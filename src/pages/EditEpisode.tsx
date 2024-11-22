import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { useQuery } from "@tanstack/react-query";
import { episodeSchema, type EpisodeFormValues } from "@/types/podcast";

const EditEpisode = () => {
  const { id, episodeId } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: episode, isLoading } = useQuery({
    queryKey: ["episode", episodeId],
    queryFn: async () => {
      // Here you would typically fetch the episode data
      // This is a mock implementation
      return {
        podcastId: id,
        title: "Understanding React Hooks",
        description: "Deep dive into React Hooks",
        episodeNumber: 1,
        season: 1,
        type: "full" as const,
        explicit: "false",
        keywords: "react, hooks, javascript",
        duration: 1800,
        fileSize: 15000000,
        audioFile: null,
      } as EpisodeFormValues;
    },
  });

  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    values: episode,
  });

  const onSubmit = async (values: EpisodeFormValues) => {
    try {
      // Here you would typically make an API call to update the episode
      console.log(values);
      toast({
        title: "Success",
        description: "Your episode has been updated successfully!",
      });
      navigate(`/podcast/${id}/episode/${episodeId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update episode. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/podcast/${id}/episode/${episodeId}`)}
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
                onClick={() => navigate(`/podcast/${id}/episode/${episodeId}`)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditEpisode;