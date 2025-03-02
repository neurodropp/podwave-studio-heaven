
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PublisherImageUpload } from "@/components/publisher/PublisherImageUpload";
import { PublisherFormFields } from "@/components/publisher/PublisherFormFields";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import { ContactLinksList } from "@/components/publisher/ContactLinksList";
import { FormLabel } from "@/components/ui/form";
import { ContactLink } from "@/types/podcast";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const publisherSelectionSchema = z.object({
  selection: z.enum(["new", "existing"]),
  publisherId: z.string().optional()
});

type PublisherSelectionFormValues = z.infer<typeof publisherSelectionSchema>;

interface PublisherStepProps {
  onSelectPublisher: (publisherId: string) => void;
  onCreatePublisher: (values: any) => void;
  isCreatingPublisher: boolean;
  publisherForm: any;
}

export function PublisherStep({
  onSelectPublisher,
  onCreatePublisher,
  isCreatingPublisher,
  publisherForm
}: PublisherStepProps) {
  const publisherSelectionForm = useForm<PublisherSelectionFormValues>({
    resolver: zodResolver(publisherSelectionSchema),
    defaultValues: {
      selection: "existing"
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
  
  // Auto-select first publisher if available and we're on existing tab
  useEffect(() => {
    const selection = publisherSelectionForm.getValues("selection");
    if (selection === "existing" && publishers.length > 0 && !publisherSelectionForm.getValues("publisherId")) {
      publisherSelectionForm.setValue("publisherId", publishers[0].id);
    }
  }, [publishers, publisherSelectionForm]);

  const handlePublisherSelectionSubmit = (data: PublisherSelectionFormValues) => {
    if (data.selection === "existing" && data.publisherId) {
      onSelectPublisher(data.publisherId);
    }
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

  const publisherSelection = useWatch({
    control: publisherSelectionForm.control,
    name: "selection",
    defaultValue: "existing"
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow space-y-6">
      <h2 className="text-xl font-semibold">Select Publisher</h2>
      <p className="text-gray-600">Choose an existing publisher or create a new one</p>
      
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
            <Form {...publisherSelectionForm}>
              <form onSubmit={publisherSelectionForm.handleSubmit(handlePublisherSelectionSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <p className="font-medium">Select an existing publisher:</p>
                  <RadioGroup 
                    onValueChange={(value) => publisherSelectionForm.setValue("publisherId", value)}
                    defaultValue={publishers[0]?.id}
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
                
                <div className="flex justify-end">
                  <Button type="submit">
                    Continue
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <div className="space-y-4">
              <p>No publishers found. Please create a new one.</p>
              <div className="flex justify-end">
                <Button
                  onClick={() => publisherSelectionForm.setValue("selection", "new")}
                >
                  Create New Publisher
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {publisherSelection === "new" && (
        <div className="p-4 bg-gray-50 rounded-md">
          <Form {...publisherForm}>
            <form onSubmit={publisherForm.handleSubmit(onCreatePublisher)} className="space-y-6">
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
                  disabled={isCreatingPublisher}
                >
                  {isCreatingPublisher ? "Creating..." : "Create Publisher & Continue"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
