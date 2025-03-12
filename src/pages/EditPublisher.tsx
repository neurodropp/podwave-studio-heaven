
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormLabel } from "@/components/ui/form";
import { Publisher, ContactLink } from "@/types/podcast";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import { PublisherFormFields } from "@/components/publisher/PublisherFormFields";
import { ContactLinksList } from "@/components/publisher/ContactLinksList";
import { PublisherImageUpload } from "@/components/publisher/PublisherImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { usePublisherForm } from "@/hooks/usePublisherForm";
import { usePublisherQuery } from "@/hooks/usePublisherQuery";
import { BackToDashboard } from "@/components/common/BackToDashboard";
import { ArrowLeft } from "lucide-react";

const EditPublisher = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingContact, setEditingContact] = useState<string | null>(null);

  const { data: publisher, isLoading } = usePublisherQuery(id, toast);
  const form = usePublisherForm(publisher);

  const updatePublisherMutation = useMutation({
    mutationFn: async (values: Publisher) => {
      const { data, error } = await supabase
        .from('publishers')
        .update({
          name: values.name,
          description: values.description,
          website: values.website,
          email: values.email,
          profile_image_url: values.profileImage,
          contact_links: values.contactLinks || []
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publisher", id] });
      toast({
        title: "Success",
        description: "Publisher details updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update publisher details. Please try again.",
        variant: "destructive",
      });
      console.error("Update error:", error);
    },
  });

  const onSubmit = async (values: Publisher) => {
    updatePublisherMutation.mutate(values);
  };

  const handleAddContact = (contact: ContactLink) => {
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = [...currentLinks, contact];
    form.setValue("contactLinks", updatedLinks);
    
    const currentValues = form.getValues();
    updatePublisherMutation.mutate({
      ...currentValues,
      contactLinks: updatedLinks
    });
  };

  const handleEditContact = (contact: ContactLink) => {
    setEditingContact(contact.id);
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.map((link) =>
      link.id === contact.id ? { ...contact } : link
    );
    form.setValue("contactLinks", updatedLinks);
    
    const currentValues = form.getValues();
    updatePublisherMutation.mutate({
      ...currentValues,
      contactLinks: updatedLinks
    });
  };

  const handleRemoveContact = (contactId: string) => {
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.filter((link) => link.id !== contactId);
    form.setValue("contactLinks", updatedLinks);
    
    const currentValues = form.getValues();
    updatePublisherMutation.mutate({
      ...currentValues,
      contactLinks: updatedLinks
    });
  };

  if (isLoading) {
    return <div className="p-8" id="edit-publisher-loading">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8" id="edit-publisher-page">
      <div className="mx-auto max-w-3xl" id="edit-publisher-container">
        <Button
          variant="ghost"
          onClick={() => navigate(`/publisher/${id}`)}
          className="mb-6"
          id="back-to-publisher-btn"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Publisher Details
        </Button>

        <div className="mb-8" id="edit-publisher-header">
          <h1 className="text-3xl font-bold text-gray-900">Edit Publisher</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your publisher details below
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" id="edit-publisher-form">
            <div className="rounded-lg border bg-card p-6 space-y-6" id="edit-publisher-form-content">
              <PublisherImageUpload form={form} />
              <PublisherFormFields form={form} />

              <div className="space-y-4" id="edit-publisher-contacts-section">
                <div className="flex items-center justify-between">
                  <FormLabel>Contact Links</FormLabel>
                  <AddContactDialog 
                    onAddContact={handleAddContact}
                    editingContact={editingContact ? form.getValues("contactLinks")?.find(c => c.id === editingContact) : undefined}
                    onClose={() => setEditingContact(null)}
                  />
                </div>
                <ContactLinksList
                  contactLinks={form.watch("contactLinks")}
                  onRemoveContact={handleRemoveContact}
                  onEditContact={handleEditContact}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4" id="edit-publisher-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/publisher/${id}`)}
                id="edit-publisher-cancel-btn"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={updatePublisherMutation.isPending}
                id="edit-publisher-save-btn"
              >
                {updatePublisherMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditPublisher;
