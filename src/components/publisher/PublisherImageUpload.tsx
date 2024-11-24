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
import { Publisher } from "@/types/podcast";

export const PublisherImageUpload = ({
  form,
}: {
  form: UseFormReturn<Publisher>;
}) => {
  return (
    <FormField
      control={form.control}
      name="profileImage"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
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
                    alt="Profile preview"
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
            Upload a square image for your publisher profile
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};