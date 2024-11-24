import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Image, Trash2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { Publisher } from "@/types/podcast";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useRef } from "react";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b";

export const PublisherImageUpload = ({
  form,
}: {
  form: UseFormReturn<Publisher>;
}) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const { error: uploadError, data } = await supabase.storage
        .from('publisher-images')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('publisher-images')
        .getPublicUrl(fileName);

      // Update the form with the new profile_image_url
      form.setValue('profile_image_url', publicUrl);
      
      return publicUrl;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
      console.error('Upload error:', error);
      return null;
    }
  };

  return (
    <FormField
      control={form.control}
      name="profile_image_url"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
          <FormControl>
            <div className="flex items-center gap-4">
              <div className="h-32 w-32 overflow-hidden rounded-lg border bg-gray-100">
                {value ? (
                  <img
                    src={value}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = FALLBACK_IMAGE;
                    }}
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
                    onClick={() => onChange(null)}
                    className="flex items-center gap-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                )}
              </div>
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