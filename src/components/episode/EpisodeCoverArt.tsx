import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Image, Trash2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";

interface EpisodeCoverArtProps {
  form: UseFormReturn<any>;
  podcastId?: string;
}

export function EpisodeCoverArt({ form, podcastId }: EpisodeCoverArtProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Query to get podcast cover art as fallback
  const { data: podcastCoverArt } = useQuery({
    queryKey: ["podcast-cover", podcastId],
    queryFn: async () => {
      if (!podcastId) return null;
      
      const { data, error } = await supabase
        .from('podcasts')
        .select('cover_image_url')
        .eq('id', podcastId)
        .single();
      
      if (error) throw error;
      return data?.cover_image_url;
    },
    enabled: !!podcastId, // Only run query if podcastId exists
  });

  const handleImageUpload = async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      
      const { error: uploadError, data } = await supabase.storage
        .from('episodes')
        .upload(fileName, file, {
          upsert: true,
          contentType: file.type
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('episodes')
        .getPublicUrl(fileName);

      form.setValue('image_url', publicUrl, { shouldDirty: true });
      
      toast({
        title: "Success",
        description: "Cover art uploaded successfully",
      });
      
      return publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload image. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  return (
    <FormField
      control={form.control}
      name="image_url"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Cover Art</FormLabel>
          <FormControl>
            <div className="flex items-center gap-4">
              <div className="h-32 w-32 overflow-hidden rounded-lg border bg-gray-100">
                {value || podcastCoverArt ? (
                  <img
                    src={value || podcastCoverArt}
                    alt="Cover art preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Image className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await handleImageUpload(file);
                      if (url) {
                        onChange(url);
                      }
                    }
                  }}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2"
                >
                  <Image className="h-4 w-4" />
                  Add Image
                </Button>
                {value && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      onChange(null);
                      form.setValue('image_url', null, { shouldDirty: true });
                    }}
                    className="flex items-center gap-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}