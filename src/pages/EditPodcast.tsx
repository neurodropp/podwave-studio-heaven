import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { podcastSchema, type PodcastFormValues } from "@/types/podcast";
import { useQuery } from "@tanstack/react-query";

const EditPodcast = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: podcast, isLoading } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      // Here you would typically fetch the podcast data
      // This is a mock implementation
      return {
        title: "Example Podcast",
        description: "This is an example podcast",
        author: "John Doe",
        email: "john@example.com",
        category: "technology",
        language: "en",
        explicit: "false",
        copyright: "© 2024 Example Podcast",
        website: "https://example.com",
        coverImage: "",
      };
    },
  });

  const form = useForm<PodcastFormValues>({
    resolver: zodResolver(podcastSchema),
    values: podcast,
  });

  const onSubmit = async (values: PodcastFormValues) => {
    try {
      // Here you would typically make an API call to update the podcast
      console.log(values);
      toast({
        title: "Success",
        description: "Your podcast has been updated successfully!",
      });
      navigate(`/podcast/${id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update podcast. Please try again.",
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
          onClick={() => navigate(`/podcast/${id}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Podcast
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Podcast</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your podcast details below
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Basic Information</h2>
                <p className="text-sm text-gray-500">
                  These details will be visible to your listeners
                </p>
              </div>
              <PodcastBasicInfo form={form} />
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Additional Information</h2>
                <p className="text-sm text-gray-500">
                  Add metadata to help listeners find your podcast
                </p>
              </div>
              <PodcastMetadata form={form} />
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Cover Art</h2>
                <p className="text-sm text-gray-500">
                  Upload artwork for your podcast
                </p>
              </div>
              <PodcastCoverArt form={form} />
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/podcast/${id}`)}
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

export default EditPodcast;