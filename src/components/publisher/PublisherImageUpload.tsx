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
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useRef } from "react";
import { PublisherImagePreview } from "./PublisherImagePreview";
import { ImageUploadButtons } from "./ImageUploadButtons";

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
      const { error: uploadError } = await supabase.storage
        .from('publisher-images')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('publisher-images')
        .getPublicUrl(fileName);

      form.setValue('profileImage', publicUrl);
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

  const handleImageDelete = async (imageUrl: string) => {
    try {
      const fileName = imageUrl.split('/').pop();
      if (!fileName) return;

      const { error } = await supabase.storage
        .from('publisher-images')
        .remove([fileName]);

      if (error) throw error;

      form.setValue('profileImage', null);
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete image. Please try again.",
        variant: "destructive",
      });
      console.error('Delete error:', error);
    }
  };

  return (
    <FormField
      control={form.control}
      name="profileImage"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
          <FormControl>
            <div className="flex items-center gap-4">
              <PublisherImagePreview imageUrl={value} fallbackImage={FALLBACK_IMAGE} />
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
                <ImageUploadButtons
                  fileInputRef={fileInputRef}
                  hasImage={!!value}
                  onRemove={() => value && handleImageDelete(value)}
                />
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