
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePublisherForm } from "@/hooks/usePublisherForm";
import { useToast } from "@/components/ui/use-toast";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { episodeSchema } from "@/types/podcast";
import { WizardProgressBar } from "@/components/wizard/WizardProgressBar";
import { PublisherStep } from "@/components/wizard/PublisherStep";
import { PodcastStep } from "@/components/wizard/PodcastStep";
import { EpisodeStep } from "@/components/wizard/EpisodeStep";
import { CompleteStep } from "@/components/wizard/CompleteStep";

type Step = "publisher" | "podcast" | "episode" | "complete";
type EpisodeFormValues = z.infer<typeof episodeSchema>;

const Wizard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<Step>("publisher");
  const [selectedPublisherId, setSelectedPublisherId] = useState<string | null>(null);
  const [selectedPodcastId, setSelectedPodcastId] = useState<string | null>(null);
  const [newEpisodeId, setNewEpisodeId] = useState<string | null>(null);

  const publisherForm = usePublisherForm();
  const { form: podcastForm, onSubmit: submitPodcast, isSubmitting: isSubmittingPodcast } = usePodcastForm();

  // Update podcast form whenever the publisher ID changes
  useEffect(() => {
    if (selectedPublisherId) {
      podcastForm.setValue("publisherId", selectedPublisherId);
    }
  }, [selectedPublisherId, podcastForm]);

  const episodeForm = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
      podcastId: selectedPodcastId || undefined,
      publishDate: new Date().toISOString(),
    }
  });

  // Update episode form whenever the podcast ID changes
  useEffect(() => {
    if (selectedPodcastId) {
      episodeForm.setValue("podcastId", selectedPodcastId);
    }
  }, [selectedPodcastId, episodeForm]);

  // Fetch selected podcast data to get team information
  const { data: podcastData } = useQuery({
    queryKey: ['podcast', selectedPodcastId],
    queryFn: async () => {
      if (!selectedPodcastId) return null;
      
      const { data, error } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', selectedPodcastId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!selectedPodcastId,
  });

  const createPublisherMutation = useMutation({
    mutationFn: async (values: any) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('publishers')
        .insert({
          name: values.name,
          description: values.description,
          website: values.website,
          email: values.email,
          user_id: user.id,
          logo_url: values.logo,
          profile_image_url: values.profileImage,
          contact_links: values.contactLinks || [],
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: "Publisher created successfully!",
      });
      setSelectedPublisherId(data.id);
      setCurrentStep("podcast");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create publisher",
        variant: "destructive",
      });
    },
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
          podcast_id: selectedPodcastId,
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
      setNewEpisodeId(data.id);
      setCurrentStep("complete");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create episode. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSelectPublisher = (publisherId: string) => {
    setSelectedPublisherId(publisherId);
    setCurrentStep("podcast");
  };

  const handleCreatePublisher = (values: any) => {
    createPublisherMutation.mutate(values);
  };

  const handleSelectPodcast = (podcastId: string) => {
    setSelectedPodcastId(podcastId);
    setCurrentStep("episode");
  };

  const handleCreatePodcast = async (values: any) => {
    values.publisherId = selectedPublisherId;
    try {
      // Pass isWizardFlow: true to prevent navigation
      const result = await submitPodcast(values, { isWizardFlow: true });
      setSelectedPodcastId(result.id);
      setCurrentStep("episode");
    } catch (error) {
      console.error("Error creating podcast:", error);
    }
  };

  const handleCreateEpisode = (values: EpisodeFormValues) => {
    values.podcastId = selectedPodcastId || undefined;
    createEpisodeMutation.mutate(values);
  };

  const handleGoBack = () => {
    if (currentStep === "podcast") {
      setCurrentStep("publisher");
    } else if (currentStep === "episode") {
      setCurrentStep("podcast");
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
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Content Wizard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Follow the steps below to publish new content
          </p>
        </div>

        <WizardProgressBar currentStep={currentStep} />

        <div className="space-y-6">
          {currentStep === "publisher" && (
            <PublisherStep 
              onSelectPublisher={handleSelectPublisher}
              onCreatePublisher={handleCreatePublisher}
              isCreatingPublisher={createPublisherMutation.isPending}
              publisherForm={publisherForm}
            />
          )}

          {currentStep === "podcast" && (
            <PodcastStep 
              selectedPublisherId={selectedPublisherId || ''}
              onSelectPodcast={handleSelectPodcast}
              onCreatePodcast={handleCreatePodcast}
              podcastForm={podcastForm}
              isSubmittingPodcast={isSubmittingPodcast}
              onGoBack={handleGoBack}
            />
          )}

          {currentStep === "episode" && (
            <EpisodeStep 
              episodeForm={episodeForm}
              onSubmitEpisode={handleCreateEpisode}
              isCreatingEpisode={createEpisodeMutation.isPending}
              onGoBack={handleGoBack}
              inheritedValues={{
                host: podcastData?.host,
                editor: podcastData?.editor,
                producer: podcastData?.producer,
                sound_designer: podcastData?.sound_designer,
                sound_engineer: podcastData?.sound_engineer,
                scriptwriter: podcastData?.scriptwriter,
              }}
            />
          )}

          {currentStep === "complete" && (
            <CompleteStep 
              onViewEpisode={() => navigate(`/episode/${newEpisodeId}`)}
              onReturnToDashboard={() => navigate("/dashboard")}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Wizard;
