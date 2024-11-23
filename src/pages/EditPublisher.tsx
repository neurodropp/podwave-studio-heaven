import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Globe, Mail, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { publisherSchema, ContactLink } from "@/types/podcast";
import { AddContactDialog } from "@/components/publisher/AddContactDialog";
import * as Icons from "lucide-react";

type PublisherFormValues = z.infer<typeof publisherSchema>;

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
          { id: "1", type: "twitter", url: "https://twitter.com/techmedia" },
          { id: "2", type: "linkedin", url: "https://linkedin.com/company/techmedia" },
        ],
      };
    },
  });

  const form = useForm<PublisherFormValues>({
    resolver: zodResolver(publisherSchema),
    defaultValues: publisher,
  });

  const onSubmit = async (values: PublisherFormValues) => {
    try {
      // Here you would typically make an API call to update the publisher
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

  const handleAddContact = (contact: ContactLink) => {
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

  const getIconForPlatform = (platform: string) => {
    const iconMap: Record<string, any> = {
      website: Icons.Globe,
      email: Icons.Mail,
      facebook: Icons.Facebook,
      twitter: Icons.Twitter,
      instagram: Icons.Instagram,
      linkedin: Icons.Linkedin,
      youtube: Icons.Youtube,
      github: Icons.Github,
    };
    const Icon = iconMap[platform] || Icons.Link;
    return Icon;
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
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Publisher name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your publisher"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@example.com" {...field} />
                    </FormControl>
                    <FormDescription>
                      This email will be visible to your listeners
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <FormLabel>Contact Links</FormLabel>
                  <AddContactDialog onAddContact={handleAddContact} />
                </div>
                <div className="space-y-2">
                  {form.watch("contactLinks")?.map((link) => {
                    const Icon = getIconForPlatform(link.type);
                    return (
                      <div
                        key={link.id}
                        className="flex items-center justify-between p-3 border rounded-md"
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span className="text-sm">{link.url}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveContact(link.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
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