import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FormLabel } from "@/components/ui/form";
import { Publisher, publisherSchema } from "@/types/podcast";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import { PublisherFormFields } from "@/components/publisher/PublisherFormFields";
import { ContactLinksList } from "@/components/publisher/ContactLinksList";

const EditPublisher = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: publisher, isLoading } = useQuery({
    queryKey: ["publisher", id],
    queryFn: async () => {
      // Mock data - replace with actual API call
      return {
        name: "Tech Media Group",
        description: "Leading tech podcast publisher",
        website: "https://techmedia.com",
        email: "contact@techmedia.com",
        logo: "/placeholder.svg",
        contactLinks: [
          { id: "1", type: "twitter" as const, url: "https://twitter.com/techmedia" },
          { id: "2", type: "linkedin" as const, url: "https://linkedin.com/company/techmedia" },
        ],
      } as Publisher;
    },
  });

  const form = useForm<Publisher>({
    resolver: zodResolver(publisherSchema),
    defaultValues: publisher,
  });

  const onSubmit = async (values: Publisher) => {
    try {
      console.log(values);
      toast({
        title: "Success",
        description: "Publisher details updated successfully!",
        duration: 3000,
      });
      navigate(`/publisher/${id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update publisher details. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleAddContact = (contact: Publisher["contactLinks"][number]) => {
    const currentLinks = form.getValues("contactLinks") || [];
    form.setValue("contactLinks", [...currentLinks, contact]);
  };

  const handleRemoveContact = (contactId: string) => {
    const currentLinks = form.getValues("contactLinks") || [];
    form.setValue(
      "contactLinks",
      currentLinks.filter((link) => link.id !== contactId)
    );
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/publisher/${id}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Publisher Details
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Publisher</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your publisher details below
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="rounded-lg border bg-card p-6 space-y-6">
              <PublisherFormFields form={form} />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <FormLabel>Contact Links</FormLabel>
                  <AddContactDialog onAddContact={handleAddContact} />
                </div>
                <ContactLinksList
                  contactLinks={form.watch("contactLinks")}
                  onRemoveContact={handleRemoveContact}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/publisher/${id}`)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default EditPublisher;