
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { EpisodeFormSections } from "@/components/episode/form/EpisodeFormSections";
import { useEpisodeForm } from "@/hooks/useEpisodeForm";
import * as z from "zod";
import { episodeSchema } from "@/types/podcast";
import { toast } from "@/components/ui/use-toast";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { BackToDashboard } from "@/components/common/BackToDashboard";

export type EpisodeFormValues = z.infer<typeof episodeSchema>;

const NewEpisode = () => {
  const navigate = useNavigate();
  const { form, onSubmit, isPending } = useEpisodeForm();
  const [showFormSections, setShowFormSections] = useState(false);

  // Check authentication
  useQuery({
    queryKey: ['auth-check'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to create an episode",
          variant: "destructive",
        });
        navigate("/login");
        throw new Error("Not authenticated");
      }
      return true;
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

  const handleMetadataExtracted = (hasMetadata: boolean) => {
    console.log("Metadata extracted, showing form sections:", hasMetadata);
    setShowFormSections(true);
  };

  const handleFormSubmit = (values: EpisodeFormValues) => {
    console.log("Form submission started with values:", values);
    
    // First check for podcastId which is required by the schema
    if (!values.podcastId) {
      toast({
        title: "Error",
        description: "Please select a podcast",
        variant: "destructive",
      });
      return;
    }
    
    // Then check for audioFile which is required
    if (!values.audioFile) {
      toast({
        title: "Error",
        description: "Please upload an audio file",
        variant: "destructive",
      });
      return;
    }
    
    // If all required fields are present, proceed with submission
    onSubmit(values);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8" id="new-episode-page">
      <div className="mx-auto max-w-3xl" id="new-episode-container">
        <BackToDashboard id="new-episode-back-btn" />

        <div className="mb-8" id="new-episode-header">
          <h1 className="text-3xl font-bold text-gray-900">Create New Episode</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload your audio file and fill in the episode details
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-8" id="new-episode-form">
            <div className="bg-white p-6 rounded-lg shadow" id="new-episode-upload-section">
              <h2 className="text-xl font-semibold mb-4">Step 1: Upload Audio File</h2>
              <EpisodeMediaUpload 
                form={form}
                onMetadataExtracted={handleMetadataExtracted}
              />
            </div>

            {showFormSections && (
              <div className="bg-white p-6 rounded-lg shadow" id="new-episode-details-section">
                <h2 className="text-xl font-semibold mb-4">Step 2: Episode Details</h2>
                <EpisodeFormSections 
                  form={form} 
                  podcastId={form.watch('podcastId')}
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
            )}

            {showFormSections && (
              <div className="flex justify-end gap-4" id="new-episode-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  id="new-episode-cancel-btn"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={isPending}
                  id="new-episode-create-btn"
                >
                  {isPending ? "Creating..." : "Create Episode"}
                </Button>
              </div>
            )}
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewEpisode;
