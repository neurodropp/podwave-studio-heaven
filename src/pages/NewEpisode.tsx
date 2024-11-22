import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";

const episodeSchema = z.object({
  podcastId: z.string().min(1, "Please select a podcast"),
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  episodeNumber: z.number().min(1, "Episode number must be at least 1"),
  season: z.number().min(1, "Season number must be at least 1"),
  type: z.enum(["full", "trailer", "bonus"]),
  explicit: z.string(),
  keywords: z.string(),
  audioFile: z.any(),
  duration: z.number().min(1, "Duration must be at least 1 second"),
  fileSize: z.number().min(1, "File size must be at least 1 byte"),
});

export type EpisodeFormValues = z.infer<typeof episodeSchema>;

const NewEpisode = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
    },
  });

  const onSubmit = async (values: EpisodeFormValues) => {
    try {
      // Here you would typically make an API call to create the episode
      console.log(values);
      toast({
        title: "Success",
        description: "Your episode has been created successfully!",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create episode. Please try again.",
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
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
              <Button type="submit">Create Episode</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewEpisode;