
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  onUploading?: (uploading: boolean) => void;
  bucketName: string;
  size?: "sm" | "md" | "lg";
  shape?: "square" | "rounded" | "circle";
  fallbackImage?: string;
  acceptedFileTypes?: string;
  maxFileSizeMB?: number;
}

export function ImageUpload({
  value,
  onChange,
  onUploading,
  bucketName,
  size = "md",
  shape = "rounded",
  fallbackImage,
  acceptedFileTypes = "image/*",
  maxFileSizeMB = 5
}: ImageUploadProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Size mappings
  const sizeClasses = {
    sm: "h-20 w-20",
    md: "h-32 w-32",
    lg: "h-48 w-48",
  };

  // Shape mappings
  const shapeClasses = {
    square: "",
    rounded: "rounded-lg",
    circle: "rounded-full",
  };

  const handleImageUpload = async (file: File) => {
    // Check file size
    if (file.size > maxFileSizeMB * 1024 * 1024) {
      toast({
        title: "Error",
        description: `File size exceeds ${maxFileSizeMB}MB limit.`,
        variant: "destructive",
      });
      return null;
    }

    try {
      setIsUploading(true);
      if (onUploading) onUploading(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(fileName, file, {
          upsert: true,
          contentType: file.type
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsUploading(false);
      if (onUploading) onUploading(false);
    }
  };

  const handleImageDelete = async (imageUrl: string) => {
    try {
      const fileName = imageUrl.split('/').pop();
      if (!fileName) return;

      setIsUploading(true);
      if (onUploading) onUploading(true);

      const { error } = await supabase.storage
        .from(bucketName)
        .remove([fileName]);

      if (error) throw error;

      onChange(null);
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (onUploading) onUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className={cn(
        "overflow-hidden border bg-gray-100 flex items-center justify-center", 
        sizeClasses[size],
        shapeClasses[shape]
      )}>
        {isUploading ? (
          <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
        ) : value ? (
          <img
            src={value}
            alt="Image preview"
            className="h-full w-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (fallbackImage) {
                target.src = fallbackImage;
              } else {
                target.style.display = 'none';
                target.parentElement!.innerHTML += `<div class="flex h-full w-full items-center justify-center"><Image class="h-8 w-8 text-gray-400" /></div>`;
              }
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
          accept={acceptedFileTypes}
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
          disabled={isUploading}
        >
          <Image className="h-4 w-4" />
          {isUploading ? "Uploading..." : "Add Image"}
        </Button>
        {value && !isUploading && (
          <Button
            type="button"
            variant="outline"
            onClick={() => value && handleImageDelete(value)}
            className="flex items-center gap-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
