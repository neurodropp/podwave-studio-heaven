
import { useState } from "react";
import { z } from "zod";
import { episodeSchema } from "@/types/podcast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export type Step = "publisher" | "podcast" | "episode" | "complete";
export type EpisodeFormValues = z.infer<typeof episodeSchema>;

export function useWizardState() {
  const [currentStep, setCurrentStep] = useState<Step>("publisher");
  const [selectedPublisherId, setSelectedPublisherId] = useState<string | null>(null);
  const [selectedPodcastId, setSelectedPodcastId] = useState<string | null>(null);
  const [newEpisodeId, setNewEpisodeId] = useState<string | null>(null);

  const episodeForm = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
      podcastId: selectedPodcastId || undefined,
      publishDate: new Date().toISOString(),
    }
  });

  const handleSelectPublisher = (publisherId: string) => {
    setSelectedPublisherId(publisherId);
    setCurrentStep("podcast");
  };

  const handleSelectPodcast = (podcastId: string) => {
    setSelectedPodcastId(podcastId);
    setCurrentStep("episode");
  };

  const handleGoBack = () => {
    if (currentStep === "podcast") {
      setCurrentStep("publisher");
    } else if (currentStep === "episode") {
      setCurrentStep("podcast");
    }
  };

  return {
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
  };
}
