import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { Publisher } from "@/types/podcast";
import { AddContactDialog } from "./AddContactDialog";
import { ContactLinksList } from "./ContactLinksList";

type PublisherFormFieldsProps = {
  form: UseFormReturn<Publisher>;
};

export function PublisherFormFields({ form }: PublisherFormFieldsProps) {
  return (
    <>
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
          <AddContactDialog
            onAddContact={(contact) => {
              const currentLinks = form.getValues("contactLinks") || [];
              form.setValue("contactLinks", [...currentLinks, contact]);
            }}
          />
        </div>
        <ContactLinksList
          contactLinks={form.watch("contactLinks")}
          onRemoveContact={(id) => {
            const currentLinks = form.getValues("contactLinks") || [];
            form.setValue(
              "contactLinks",
              currentLinks.filter((link) => link.id !== id)
            );
          }}
        />
      </div>
    </>
  );
}