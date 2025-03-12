
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { ImageUpload } from "./ImageUpload";

interface PodcastCoverUploadProps {
  form: UseFormReturn<any>;
  description?: string;
}

export function PodcastCoverUpload({ form, description }: PodcastCoverUploadProps) {
  return (
    <FormField
      control={form.control}
      name="coverImageUrl"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <ImageUpload
              value={field.value}
              onChange={(url) => field.onChange(url)}
              bucketName="podcast-covers"
              size="md"
              shape="square"
              acceptedFileTypes="image/jpeg,image/png,image/webp"
              maxFileSizeMB={2}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
