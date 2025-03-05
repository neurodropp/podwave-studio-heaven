import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UUID_REGEX } from "@/lib/utils";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Form } from "@/components/ui/form";
import { useEffect } from "react";
import { useEpisodeForm, EpisodeFormValues } from "@/hooks/useEpisodeForm";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type EpisodeParams = {
  publisherSlug?: string;
  podcastSlug?: string;
  episodeSlug?: string;
  id?: string;
  episodeId?: string;
}

const EditEpisode = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug, episodeSlug, id: podcastId, episodeId } = params as EpisodeParams;
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Determine if we're using legacy route or slug route
  const isLegacyRoute = !!(podcastId && episodeId);
  const isValidPodcastId = podcastId && UUID_REGEX.test(podcastId);
  const isValidEpisodeId = episodeId && UUID_REGEX.test(episodeId);
  const useSlugUrls = !!(publisherSlug && podcastSlug && episodeSlug);
  const episodeIdentifier = episodeSlug || episodeId;

  const { data: episode, isLoading, error } = useQuery({
    queryKey: ["episode", episodeIdentifier],
    queryFn: async () => {
      if (isLegacyRoute && !isValidEpisodeId) {
        throw new Error("Invalid episode ID format");
      }
      
      let query = supabase.from("episodes").select("*");
      
      if (isLegacyRoute) {
        // Legacy route using ID
        query = query.eq('id', episodeId);
      } else {
        // New route using slug
        query = query.eq('slug', episodeSlug);
        
        // Add podcast slug condition if available
        if (podcastSlug) {
          query = query.eq('podcasts.slug', podcastSlug);
        }
      }

      const { data, error } = await query.single();

      if (error) throw error;
      if (!data) throw new Error("Episode not found");

      return data;
    },
    enabled: !!episodeIdentifier && (isLegacyRoute ? isValidEpisodeId : true),
  });

  // Initialize the form with the episode data - pass the preventRedirect option
  const { form, onSubmit, isPending } = useEpisodeForm(undefined, { preventRedirect: true });

  // Set form values when episode data is loaded
  useEffect(() => {
    if (episode) {
      form.reset({
        id: episode.id,
        podcastId: episode.podcast_id,
        title: episode.title,
        description: episode.description,
        episodeNumber: episode.episode_number,
        season: episode.season_number,
        type: episode.type,
        explicit: episode.explicit ? "true" : "false",
        audioUrl: episode.audio_url || "",
        imageUrl: episode.image_url || "",
        publishDate: new Date(episode.publish_date).toISOString(),
        publish_date: new Date(episode.publish_date).toISOString(),
        duration: episode.duration,
        host: episode.host || "",
        editor: episode.editor || "",
        producer: episode.producer || "",
        guest: episode.guest || "",
        sound_designer: episode.sound_designer || "",
        sound_engineer: episode.sound_engineer || "",
        scriptwriter: episode.scriptwriter || "",
      });
    }
  }, [episode, form]);

  if ((isLegacyRoute && (!isValidPodcastId || !isValidEpisodeId)) || (!isLegacyRoute && !episodeSlug)) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Episode Format</h1>
          <p className="text-gray-600 mb-6">The podcast or episode format is invalid.</p>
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

  const handleSubmit = (values: EpisodeFormValues) => {
    // Make sure we have the episode ID
    const formValues = {
      ...values,
      id: episode?.id
    };
    
    // If we have a podcast ID from the URL, use it
    if (podcastId) {
      formValues.podcastId = podcastId;
    }
    
    onSubmit(formValues);
  };

  const handleCancel = () => {
    if (useSlugUrls) {
      navigate(`/dashboard/${publisherSlug}/${podcastSlug}/${episodeSlug}`);
    } else if (podcastId) {
      navigate(`/podcast/${podcastId}`);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="p-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold">Edit Episode</h1>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
              <div className="space-y-8">
                <EpisodeBasicInfo form={form} />
                <EpisodeMetadata form={form} />
                <EpisodeTeamForm form={form} />
              </div>
              <div>
                <EpisodeMediaUpload form={form} />
              </div>
            </div>
            
            <div className="flex justify-end gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isPending}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditEpisode;
