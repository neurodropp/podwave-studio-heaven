
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { ImageUpload } from "./ImageUpload";

interface PublisherImageUploadProps {
  form: UseFormReturn<any>;
  description?: string;
}

export function PublisherImageUpload({ form, description }: PublisherImageUploadProps) {
  return (
    <FormField
      control={form.control}
      name="profileImage"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
          <FormControl>
            <ImageUpload
              value={field.value}
              onChange={(url) => field.onChange(url)}
              bucketName="publisher-images"
              size="md"
              shape="rounded"
              acceptedFileTypes="image/jpeg,image/png,image/webp"
              maxFileSizeMB={2}
            />
          </FormControl>
          {description || (
            <FormDescription>
              Upload a square image for your publisher profile
            </FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
