import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { usePublisherForm } from "@/hooks/usePublisherForm";
import { Form } from "@/components/ui/form";
import { PublisherFormFields } from "@/components/publisher/PublisherFormFields";
import { PublisherImageUpload } from "@/components/publisher/PublisherImageUpload";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import { ContactLinksList } from "@/components/publisher/ContactLinksList";
import { FormLabel } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { PodcastTeamForm } from "@/components/podcast/PodcastTeamForm";
import { PodcastFormSection } from "@/components/podcast/PodcastFormSection";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { ContactLink } from "@/types/podcast";
import { useMutation } from "@tanstack/react-query";
import { episodeSchema } from "@/types/podcast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Step = "publisher" | "podcast" | "episode" | "complete";

const publisherSelectionSchema = z.object({
  selection: z.enum(["new", "existing"]),
  publisherId: z.string().optional()
});

const podcastSelectionSchema = z.object({
  selection: z.enum(["new", "existing"]),
  podcastId: z.string().optional()
});

type PublisherSelectionFormValues = z.infer<typeof publisherSelectionSchema>;
type PodcastSelectionFormValues = z.infer<typeof podcastSelectionSchema>;
type EpisodeFormValues = z.infer<typeof episodeSchema>;

const Wizard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<Step>("publisher");
  const [selectedPublisherId, setSelectedPublisherId] = useState<string | null>(null);
  const [selectedPodcastId, setSelectedPodcastId] = useState<string | null>(null);
  const [newEpisodeId, setNewEpisodeId] = useState<string | null>(null);

  const publisherSelectionForm = useForm<PublisherSelectionFormValues>({
    resolver: zodResolver(publisherSelectionSchema),
    defaultValues: {
      selection: "existing"
    }
  });

  const podcastSelectionForm = useForm<PodcastSelectionFormValues>({
    resolver: zodResolver(podcastSelectionSchema),
    defaultValues: {
      selection: "existing"
    }
  });

  const publisherForm = usePublisherForm();

  const { form: podcastForm, onSubmit: submitPodcast, isSubmitting: isSubmittingPodcast } = usePodcastForm();

  const episodeForm = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      type: "full",
      explicit: "false",
      podcastId: selectedPodcastId || undefined,
      publishDate: new Date().toISOString(),
    }
  });

  const { data: publishers = [], isLoading: isLoadingPublishers } = useQuery({
    queryKey: ['publishers'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('publishers')
        .select('*')
        .eq('user_id', session.user.id);
      
      if (error) throw error;
      return data || [];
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

  const handlePublisherSelectionSubmit = (data: PublisherSelectionFormValues) => {
    if (data.selection === "existing" && data.publisherId) {
      setSelectedPublisherId(data.publisherId);
      setCurrentStep("podcast");
    } else if (data.selection === "new") {
      publisherSelectionForm.setValue("selection", "new");
    }
  };

  const handlePublisherSubmit = (values: any) => {
    createPublisherMutation.mutate(values);
  };

  const handlePodcastSelectionSubmit = (data: PodcastSelectionFormValues) => {
    if (data.selection === "existing" && data.podcastId) {
      setSelectedPodcastId(data.podcastId);
      setCurrentStep("episode");
    } else if (data.selection === "new") {
      podcastSelectionForm.setValue("selection", "new");
    }
  };

  const handlePodcastSubmit = (values: any) => {
    values.publisherId = selectedPublisherId;
    submitPodcast(values);
    setSelectedPodcastId(values.id);
    setCurrentStep("episode");
  };

  const handleEpisodeSubmit = (values: EpisodeFormValues) => {
    values.podcastId = selectedPodcastId || undefined;
    createEpisodeMutation.mutate(values);
  };

  const handleAddContact = (contact: ContactLink) => {
    const currentLinks = publisherForm.getValues("contactLinks") || [];
    const updatedLinks = [...currentLinks, contact];
    publisherForm.setValue("contactLinks", updatedLinks);
  };

  const handleEditContact = (contact: ContactLink) => {
    const currentLinks = publisherForm.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.map((link) =>
      link.id === contact.id ? contact : link
    );
    publisherForm.setValue("contactLinks", updatedLinks);
  };

  const handleRemoveContact = (contactId: string) => {
    const currentLinks = publisherForm.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.filter((link) => link.id !== contactId);
    publisherForm.setValue("contactLinks", updatedLinks);
  };

  const handleGoBack = () => {
    if (currentStep === "podcast") {
      setCurrentStep("publisher");
    } else if (currentStep === "episode") {
      setCurrentStep("podcast");
    }
  };

  const publisherSelection = publisherSelectionForm.watch("selection");
  const podcastSelection = podcastSelectionForm.watch("selection");

  if (selectedPodcastId && episodeForm.getValues("podcastId") !== selectedPodcastId) {
    episodeForm.setValue("podcastId", selectedPodcastId);
  }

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

        <div className="mb-10">
          <div className="flex justify-between items-center">
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center",
                currentStep === "publisher" ? "bg-primary text-white" : 
                currentStep === "podcast" || currentStep === "episode" || currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
              )}>
                {currentStep === "publisher" ? "1" : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <span className="text-xs mt-1">Publisher</span>
            </div>
            <div className={cn("flex-1 h-1 mx-2", 
              currentStep === "podcast" || currentStep === "episode" || currentStep === "complete" ? "bg-green-500" : "bg-gray-200"
            )} />
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center",
                currentStep === "podcast" ? "bg-primary text-white" : 
                currentStep === "episode" || currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
              )}>
                {currentStep === "podcast" || currentStep === "publisher" ? "2" : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <span className="text-xs mt-1">Podcast</span>
            </div>
            <div className={cn("flex-1 h-1 mx-2", 
              currentStep === "episode" || currentStep === "complete" ? "bg-green-500" : "bg-gray-200"
            )} />
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center",
                currentStep === "episode" ? "bg-primary text-white" : 
                currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
              )}>
                {currentStep === "episode" || currentStep === "publisher" || currentStep === "podcast" ? "3" : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <span className="text-xs mt-1">Episode</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {currentStep === "publisher" && (
            <div className="p-6 bg-white rounded-lg shadow space-y-6">
              <h2 className="text-xl font-semibold">Select Publisher</h2>
              <p className="text-gray-600">Choose an existing publisher or create a new one</p>
              
              <Form {...publisherSelectionForm}>
                <form onSubmit={publisherSelectionForm.handleSubmit(handlePublisherSelectionSubmit)} className="space-y-6">
                  <RadioGroup 
                    defaultValue={publisherSelectionForm.getValues("selection")}
                    onValueChange={(value) => publisherSelectionForm.setValue("selection", value as "new" | "existing")}
                    className="space-y-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="existing" id="existing-publisher" />
                      <label htmlFor="existing-publisher" className="font-medium">Use existing publisher</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="new" id="new-publisher" />
                      <label htmlFor="new-publisher" className="font-medium">Create new publisher</label>
                    </div>
                  </RadioGroup>

                  {publisherSelection === "existing" && (
                    <div className="p-4 bg-gray-50 rounded-md">
                      {isLoadingPublishers ? (
                        <p>Loading publishers...</p>
                      ) : publishers.length > 0 ? (
                        <div className="space-y-4">
                          <p className="font-medium">Select an existing publisher:</p>
                          <RadioGroup 
                            onValueChange={(value) => publisherSelectionForm.setValue("publisherId", value)}
                            className="space-y-2"
                          >
                            {publishers.map((publisher) => (
                              <div key={publisher.id} className="flex items-center space-x-2">
                                <RadioGroupItem value={publisher.id} id={`publisher-${publisher.id}`} />
                                <label htmlFor={`publisher-${publisher.id}`}>{publisher.name}</label>
                              </div>
                            ))}
                          </RadioGroup>
                        </div>
                      ) : (
                        <p>No publishers found. Please create a new one.</p>
                      )}
                    </div>
                  )}

                  {publisherSelection === "new" && (
                    <div className="p-4 bg-gray-50 rounded-md">
                      <Form {...publisherForm}>
                        <form onSubmit={publisherForm.handleSubmit(handlePublisherSubmit)} className="space-y-6">
                          <PublisherImageUpload form={publisherForm} />
                          <PublisherFormFields form={publisherForm} />

                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <FormLabel>Contact Links</FormLabel>
                              <AddContactDialog onAddContact={handleAddContact} />
                            </div>
                            <ContactLinksList
                              contactLinks={publisherForm.watch("contactLinks")}
                              onRemoveContact={handleRemoveContact}
                              onEditContact={handleEditContact}
                            />
                          </div>

                          <div className="flex justify-end">
                            <Button 
                              type="submit"
                              disabled={createPublisherMutation.isPending}
                            >
                              {createPublisherMutation.isPending ? "Creating..." : "Create Publisher & Continue"}
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </div>
                  )}

                  {publisherSelection === "existing" && (
                    <div className="flex justify-end">
                      <Button 
                        type="submit"
                        disabled={!publisherSelectionForm.getValues("publisherId")}
                      >
                        Continue
                      </Button>
                    </div>
                  )}
                </form>
              </Form>
            </div>
          )}

          {currentStep === "podcast" && (
            <div className="p-6 bg-white rounded-lg shadow space-y-6">
              <h2 className="text-xl font-semibold">Select Podcast</h2>
              <p className="text-gray-600">Choose an existing podcast or create a new one</p>
              
              <Form {...podcastSelectionForm}>
                <form onSubmit={podcastSelectionForm.handleSubmit(handlePodcastSelectionSubmit)} className="space-y-6">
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
                        <div className="space-y-4">
                          <p className="font-medium">Select an existing podcast:</p>
                          <RadioGroup 
                            onValueChange={(value) => podcastSelectionForm.setValue("podcastId", value)}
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
                      ) : (
                        <p>No podcasts found for this publisher. Please create a new one.</p>
                      )}
                    </div>
                  )}

                  {podcastSelection === "new" && (
                    <div className="p-4 bg-gray-50 rounded-md">
                      <Form {...podcastForm}>
                        <form onSubmit={podcastForm.handleSubmit(handlePodcastSubmit)} className="space-y-8">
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
                              onClick={handleGoBack}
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

                  {podcastSelection === "existing" && (
                    <div className="flex justify-end space-x-4">
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={handleGoBack}
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>
                      <Button 
                        type="submit"
                        disabled={!podcastSelectionForm.getValues("podcastId")}
                      >
                        Continue
                      </Button>
                    </div>
                  )}
                </form>
              </Form>
            </div>
          )}

          {currentStep === "episode" && (
            <div className="p-6 bg-white rounded-lg shadow space-y-6">
              <h2 className="text-xl font-semibold">Create Episode</h2>
              <p className="text-gray-600">Create a new episode for your podcast</p>
              
              <Form {...episodeForm}>
                <form onSubmit={episodeForm.handleSubmit(handleEpisodeSubmit)} className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Episode Details</h3>
                    <EpisodeBasicInfo form={episodeForm} />
                  </div>

                  <Separator />

                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Media</h3>
                    <EpisodeMediaUpload form={episodeForm} />
                  </div>

                  <Separator />
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Metadata</h3>
                    <EpisodeMetadata form={episodeForm} />
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={handleGoBack}
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createEpisodeMutation.isPending}
                    >
                      {createEpisodeMutation.isPending ? "Creating..." : "Create Episode"}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          )}

          {currentStep === "complete" && (
            <div className="p-6 bg-white rounded-lg shadow space-y-6 text-center">
              <div className="flex flex-col items-center justify-center py-6">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold">Content Created Successfully!</h2>
                <p className="text-gray-600 mt-2">Your episode has been created and is ready to publish.</p>
              </div>
              
              <div className="flex justify-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                >
                  Return to Dashboard
                </Button>
                {newEpisodeId && (
                  <Button
                    onClick={() => navigate(`/episode/${newEpisodeId}`)}
                  >
                    View Episode
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wizard;
