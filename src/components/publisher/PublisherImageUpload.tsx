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
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b";

export const PublisherImageUpload = ({
  form,
}: {
  form: UseFormReturn<Publisher>;
}) => {
  const { toast } = useToast();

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
      name="profileImage"
      render={({ field: { value, onChange } }) => (
        <FormItem>
          <FormLabel>Profile Image</FormLabel>
          <FormControl>
            <div className="flex items-center gap-4">
              <div className="h-32 w-32 overflow-hidden rounded-lg border bg-gray-100">
                {value ? (
                  <img
                    src={typeof value === "string" ? value : URL.createObjectURL(value)}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = FALLBACK_IMAGE;
                    }}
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
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await handleImageUpload(file);
                    if (url) {
                      onChange(url);
                    }
                  }
                }}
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