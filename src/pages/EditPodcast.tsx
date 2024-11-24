import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { podcastSchema, type PodcastFormValues } from "@/types/podcast";
import { supabase } from "@/integrations/supabase/client";

const EditPodcast = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Validate that id is a valid UUID
  const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '');
  
  const { data: podcast, isLoading, error: queryError } = useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      if (!isValidUUID) {
        throw new Error("Invalid podcast ID format");
      }

      const { data, error } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      // Transform the data to match form values
      return {
        ...data,
        explicit: data.explicit ? 'true' : 'false',
        coverImage: data.cover_image_url,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    },
    enabled: isValidUUID, // Only run query if ID is valid UUID
  });

  const updatePodcastMutation = useMutation({
    mutationFn: async (values: PodcastFormValues) => {
      if (!isValidUUID) {
        throw new Error("Invalid podcast ID format");
      }

      const { data, error } = await supabase
        .from('podcasts')
        .update({
          title: values.title,
          description: values.description,
          author: values.author,
          category: values.category,
          language: values.language,
          explicit: values.explicit === 'true',
          copyright: values.copyright,
          website: values.website,
          cover_image_url: values.coverImage,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["podcast", id] });
      toast({
        title: "Success",
        description: "Your podcast has been updated successfully!",
      });
      navigate(`/podcast/${id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update podcast. Please try again.",
        variant: "destructive",
      });
      console.error("Update error:", error);
    },
  });

  const form = useForm<PodcastFormValues>({
    resolver: zodResolver(podcastSchema),
    values: podcast,
  });

  const onSubmit = async (values: PodcastFormValues) => {
    updatePodcastMutation.mutate(values);
  };

  if (!isValidUUID) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-lg border bg-destructive/10 p-6 text-destructive">
            <h2 className="text-xl font-semibold">Invalid Podcast ID</h2>
            <p className="mt-2">The provided podcast ID is not in the correct format.</p>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="mt-4"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (queryError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-lg border bg-destructive/10 p-6 text-destructive">
            <h2 className="text-xl font-semibold">Error Loading Podcast</h2>
            <p className="mt-2">Failed to load podcast details. Please try again.</p>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="mt-4"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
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
              <Button 
                type="submit"
                disabled={updatePodcastMutation.isPending}
              >
                {updatePodcastMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditPodcast;