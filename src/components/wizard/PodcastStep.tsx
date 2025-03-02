
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PodcastFormSection } from "@/components/podcast/PodcastFormSection";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastTeamForm } from "@/components/podcast/PodcastTeamForm";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const podcastSelectionSchema = z.object({
  selection: z.enum(["new", "existing"]),
  podcastId: z.string().optional()
});

type PodcastSelectionFormValues = z.infer<typeof podcastSelectionSchema>;

interface PodcastStepProps {
  selectedPublisherId: string;
  onSelectPodcast: (podcastId: string) => void;
  onCreatePodcast: (values: any) => void;
  podcastForm: any;
  isSubmittingPodcast: boolean;
  onGoBack: () => void;
}

export function PodcastStep({
  selectedPublisherId,
  onSelectPodcast,
  onCreatePodcast,
  podcastForm,
  isSubmittingPodcast,
  onGoBack
}: PodcastStepProps) {
  const podcastSelectionForm = useForm<PodcastSelectionFormValues>({
    resolver: zodResolver(podcastSelectionSchema),
    defaultValues: {
      selection: "existing"
    }
  });

  const { data: podcasts = [], isLoading: isLoadingPodcasts } = useQuery({
    queryKey: ['podcasts', selectedPublisherId],
    queryFn: async () => {
      if (!selectedPublisherId) return [];

      const { data, error } = await supabase
        .from('podcasts')
        .select('*')
        .eq('publisher_id', selectedPublisherId);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedPublisherId
  });

  // Auto-select first podcast if available and we're on existing tab
  useEffect(() => {
    const selection = podcastSelectionForm.getValues("selection");
    if (selection === "existing" && podcasts.length > 0 && !podcastSelectionForm.getValues("podcastId")) {
      podcastSelectionForm.setValue("podcastId", podcasts[0].id);
    }
  }, [podcasts, podcastSelectionForm]);

  // Set publisher ID in podcast form
  useEffect(() => {
    if (selectedPublisherId) {
      podcastForm.setValue("publisherId", selectedPublisherId);
    }
  }, [selectedPublisherId, podcastForm]);

  const handlePodcastSelectionSubmit = (data: PodcastSelectionFormValues) => {
    if (data.selection === "existing" && data.podcastId) {
      onSelectPodcast(data.podcastId);
    }
  };

  const podcastSelection = useWatch({
    control: podcastSelectionForm.control,
    name: "selection",
    defaultValue: "existing"
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow space-y-6">
      <h2 className="text-xl font-semibold">Select Podcast</h2>
      <p className="text-gray-600">Choose an existing podcast or create a new one</p>
      
      <RadioGroup 
        defaultValue={podcastSelectionForm.getValues("selection")}
        onValueChange={(value) => podcastSelectionForm.setValue("selection", value as "new" | "existing")}
        className="space-y-4"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="existing" id="existing-podcast" />
          <label htmlFor="existing-podcast" className="font-medium">Use existing podcast</label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="new" id="new-podcast" />
          <label htmlFor="new-podcast" className="font-medium">Create new podcast</label>
        </div>
      </RadioGroup>

      {podcastSelection === "existing" && (
        <div className="p-4 bg-gray-50 rounded-md">
          {isLoadingPodcasts ? (
            <p>Loading podcasts...</p>
          ) : podcasts.length > 0 ? (
            <Form {...podcastSelectionForm}>
              <form onSubmit={podcastSelectionForm.handleSubmit(handlePodcastSelectionSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <p className="font-medium">Select an existing podcast:</p>
                  <RadioGroup 
                    onValueChange={(value) => podcastSelectionForm.setValue("podcastId", value)}
                    defaultValue={podcasts[0]?.id}
                    className="space-y-2"
                  >
                    {podcasts.map((podcast) => (
                      <div key={podcast.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={podcast.id} id={`podcast-${podcast.id}`} />
                        <label htmlFor={`podcast-${podcast.id}`}>{podcast.title}</label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
                
                <div className="flex justify-end space-x-4">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={onGoBack}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  <Button type="submit">
                    Continue
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <div className="space-y-4">
              <p>No podcasts found for this publisher. Please create a new one.</p>
              <div className="flex justify-end space-x-4">
                <Button 
                  variant="outline"
                  onClick={onGoBack}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={() => podcastSelectionForm.setValue("selection", "new")}
                >
                  Create New Podcast
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {podcastSelection === "new" && (
        <div className="p-4 bg-gray-50 rounded-md">
          <Form {...podcastForm}>
            <form onSubmit={podcastForm.handleSubmit(onCreatePodcast)} className="space-y-8">
              <PodcastFormSection 
                title="Basic Information"
                description="These details will be visible to your listeners"
              >
                <PodcastBasicInfo form={podcastForm} />
              </PodcastFormSection>

              <PodcastFormSection
                title="Additional Information"
                description="Add metadata to help listeners find your podcast"
              >
                <PodcastMetadata form={podcastForm} />
              </PodcastFormSection>

              <PodcastFormSection
                title="Team & Credits"
                description="Add information about the team behind your podcast"
              >
                <PodcastTeamForm form={podcastForm} />
              </PodcastFormSection>

              <PodcastFormSection
                title="Cover Art"
                description="Upload artwork for your podcast"
              >
                <PodcastCoverArt form={podcastForm} />
              </PodcastFormSection>

              <div className="flex justify-end space-x-4">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={onGoBack}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button 
                  type="submit"
                  disabled={isSubmittingPodcast}
                >
                  {isSubmittingPodcast ? "Creating..." : "Create Podcast & Continue"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
