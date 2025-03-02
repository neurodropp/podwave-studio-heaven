
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { podcastSchema, type PodcastFormValues } from "@/types/podcast";
import { usePodcastData } from "./usePodcastData";
import { usePodcastMutation } from "./usePodcastMutation";

export const usePodcastForm = (podcastId?: string) => {
  const { data: podcast, isLoading: isLoadingPodcast } = usePodcastData(podcastId);
  
  const form = useForm<PodcastFormValues>({
    resolver: zodResolver(podcastSchema),
    values: podcast,
    defaultValues: {
      explicit: "false",
      language: "en",
    },
  });

  const mutation = usePodcastMutation(podcastId);

  // Create two separate functions to handle the different call signatures
  const handleSubmit = (values: PodcastFormValues) => {
    return mutation.mutateAsync({
      ...values,
      isWizardFlow: false
    });
  };

  const onSubmit = async (values: PodcastFormValues, options?: { isWizardFlow?: boolean }) => {
    const result = await mutation.mutateAsync({
      ...values,
      isWizardFlow: options?.isWizardFlow
    });
    return result;
  };

  return {
    form,
    onSubmit,
    handleSubmit,
    isLoading: isLoadingPodcast,
    isSubmitting: mutation.isPending,
  };
};
