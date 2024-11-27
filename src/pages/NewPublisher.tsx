import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Publisher, publisherSchema, ContactLink } from "@/types/podcast";
import { PublisherFormFields } from "@/components/publisher/PublisherFormFields";
import { PublisherImageUpload } from "@/components/publisher/PublisherImageUpload";
import { FormLabel } from "@/components/ui/form";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import { ContactLinksList } from "@/components/publisher/ContactLinksList";
import { supabase } from "@/integrations/supabase/client";

const NewPublisher = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<Publisher>({
    resolver: zodResolver(publisherSchema),
    defaultValues: {
      name: "",
      description: "",
      website: "",
      email: "",
      contactLinks: [],
    },
  });

  const createPublisherMutation = useMutation({
    mutationFn: async (values: Publisher) => {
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
          contact_links: values.contactLinks,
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
      navigate(`/publisher/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create publisher. Please try again.",
        variant: "destructive",
      });
      console.error("Creation error:", error);
    },
  });

  const onSubmit = (values: Publisher) => {
    createPublisherMutation.mutate(values);
  };

  const handleAddContact = (contact: ContactLink) => {
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = [...currentLinks, contact];
    form.setValue("contactLinks", updatedLinks);
  };

  const handleEditContact = (contact: ContactLink) => {
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.map((link) =>
      link.id === contact.id ? contact : link
    );
    form.setValue("contactLinks", updatedLinks);
  };

  const handleRemoveContact = (contactId: string) => {
    const currentLinks = form.getValues("contactLinks") || [];
    const updatedLinks = currentLinks.filter((link) => link.id !== contactId);
    form.setValue("contactLinks", updatedLinks);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Publisher</h1>
          <p className="mt-1 text-sm text-gray-500">
            Fill in the details below to create a new publisher
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="rounded-lg border bg-card p-6 space-y-6">
              <PublisherImageUpload form={form} />
              <PublisherFormFields form={form} />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <FormLabel>Contact Links</FormLabel>
                  <AddContactDialog onAddContact={handleAddContact} />
                </div>
                <ContactLinksList
                  contactLinks={form.watch("contactLinks")}
                  onRemoveContact={handleRemoveContact}
                  onEditContact={handleEditContact}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={createPublisherMutation.isPending}
              >
                {createPublisherMutation.isPending ? "Creating..." : "Create Publisher"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewPublisher;