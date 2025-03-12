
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
import { FileUpload } from "@/components/shared/FileUpload";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b";

export const PublisherImageUpload = ({
  form,
}: {
  form: UseFormReturn<Publisher>;
}) => {
  // Get publisher slug or fallback to a temporary value
  // Instead of using watch('slug') directly, we need to generate a slug from the name
  const publisherName = form.watch('name') || '';
  const publisherSlug = publisherName.toLowerCase().replace(/\s+/g, '-') || 'new-publisher';

  return (
    <FormField
      control={form.control}
      name="profileImage"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
          <FormControl>
            <FileUpload
              publisherSlug={publisherSlug}
              fileType="publisher-image"
              currentUrl={value}
              onFileChange={(url) => onChange(url)}
              previewSize="md"
            />
          </FormControl>
          <FormDescription>
            Upload a square image for your publisher profile
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
