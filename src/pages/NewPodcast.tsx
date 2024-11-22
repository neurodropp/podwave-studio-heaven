import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { podcastSchema, type PodcastFormValues } from "@/types/podcast";

const NewPodcast = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const form = useForm<PodcastFormValues>({
    resolver: zodResolver(podcastSchema),
    defaultValues: {
      explicit: "false",
      language: "en",
    },
  });

  const onSubmit = async (values: PodcastFormValues) => {
    try {
      // Here you would typically make an API call to create the podcast
      console.log(values);
      toast({
        title: "Success",
        description: "Your podcast has been created successfully!",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create podcast. Please try again.",
        variant: "destructive",
      });
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Create New Podcast</h1>
          <p className="mt-1 text-sm text-gray-500">
            Fill in the details below to create your new podcast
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
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
              <Button type="submit">Create Podcast</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewPodcast;