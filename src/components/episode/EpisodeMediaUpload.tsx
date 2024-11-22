import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { Upload } from "lucide-react";
import { EpisodeFormValues } from "@/pages/NewEpisode";

interface EpisodeMediaUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
}

export function EpisodeMediaUpload({ form }: EpisodeMediaUploadProps) {
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="audioFile"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Audio File</FormLabel>
            <FormControl>
              <div className="flex items-center gap-4">
                <div className="flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Upload MP3 file (max 200MB)
                    </p>
                  </div>
                </div>
                <Input
                  type="file"
                  accept="audio/mpeg"
                  onChange={(e) => field.onChange(e.target.files?.[0])}
                  className="hidden"
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="duration"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Duration (in seconds)</FormLabel>
            <FormControl>
              <Input type="number" min="1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="fileSize"
        render={({ field }) => (
          <FormItem>
            <FormLabel>File Size (in bytes)</FormLabel>
            <FormControl>
              <Input type="number" min="1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}