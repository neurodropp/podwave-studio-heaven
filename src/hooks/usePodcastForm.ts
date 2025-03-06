
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { podcastSchema, type PodcastFormValues } from "@/types/podcast";
import { usePodcastData } from "./usePodcastData";
import { usePodcastMutation } from "./usePodcastMutation";
import { useParams } from "react-router-dom";

export const usePodcastForm = (podcastId?: string) => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug } = params;
  
  // Determine if we're using legacy route or slug route
  const isSlugRoute = !!(publisherSlug && podcastSlug);
  
  // For slug route, pass the slug and false for isIdQuery
  // For legacy route, pass the ID and true for isIdQuery
  const identifier = isSlugRoute ? podcastSlug : podcastId;
  const isIdQuery = !isSlugRoute;
  
  const { data: podcast, isLoading: isLoadingPodcast } = usePodcastData(identifier, isIdQuery);
  
  const form = useForm<PodcastFormValues>({
    resolver: zodResolver(podcastSchema),
    values: podcast,
    defaultValues: {
      explicit: "false",
      language: "en",
    },
  });

  const mutation = usePodcastMutation(podcast?.id);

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
