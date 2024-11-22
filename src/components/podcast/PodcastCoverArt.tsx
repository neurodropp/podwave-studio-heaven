import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Upload } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";

export const PodcastCoverArt = ({
  form,
}: {
  form: UseFormReturn<PodcastFormValues>;
}) => {
  return (
    <FormField
      control={form.control}
      name="coverImage"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <div className="flex items-center gap-4">
              <div className="h-32 w-32 overflow-hidden rounded-lg border bg-gray-100">
                {field.value ? (
                  <img
                    src={
                      typeof field.value === "string"
                        ? field.value
                        : URL.createObjectURL(field.value)
                    }
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Upload className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => field.onChange(e.target.files?.[0])}
                className="max-w-[250px]"
              />
            </div>
          </FormControl>
          <FormDescription>
            Upload a square image (minimum 1400x1400 pixels, maximum 3000x3000
            pixels)
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};