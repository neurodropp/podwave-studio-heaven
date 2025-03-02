
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePublisherForm } from "@/hooks/usePublisherForm";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { PublisherStep } from "@/components/wizard/PublisherStep";
import { PodcastStep } from "@/components/wizard/PodcastStep";
import { EpisodeStep } from "@/components/wizard/EpisodeStep";
import { CompleteStep } from "@/components/wizard/CompleteStep";
import { WizardLayout } from "@/components/wizard/WizardLayout";
import { useWizardState } from "@/hooks/useWizardState";
import { useWizardMutations } from "@/hooks/useWizardMutations";

const Wizard = () => {
  const navigate = useNavigate();
  const {
    currentStep,
    setCurrentStep,
    selectedPublisherId,
    setSelectedPublisherId,
    selectedPodcastId,
    setSelectedPodcastId,
    newEpisodeId,
    setNewEpisodeId,
    episodeForm,
    handleSelectPublisher,
    handleSelectPodcast,
    handleGoBack
  } = useWizardState();

  const publisherForm = usePublisherForm();
  const { form: podcastForm, onSubmit: submitPodcast, isSubmitting: isSubmittingPodcast } = usePodcastForm();

  // Update podcast form whenever the publisher ID changes
  useEffect(() => {
    if (selectedPublisherId) {
      podcastForm.setValue("publisherId", selectedPublisherId);
    }
  }, [selectedPublisherId, podcastForm]);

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

  const { createPublisherMutation, createEpisodeMutation } = useWizardMutations({
    onPublisherSuccess: (data) => {
      setSelectedPublisherId(data.id);
      setCurrentStep("podcast");
    },
    onEpisodeSuccess: (data) => {
      setNewEpisodeId(data.id);
      setCurrentStep("complete");
    }
  });

  const handleCreatePublisher = (values: any) => {
    createPublisherMutation.mutate(values);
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

  const handleCreateEpisode = (values: any) => {
    values.podcastId = selectedPodcastId || undefined;
    createEpisodeMutation.mutate(values);
  };

  return (
    <WizardLayout currentStep={currentStep}>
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
    </WizardLayout>
  );
};

export default Wizard;
