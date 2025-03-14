
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";

interface UseAudioUploadOptions {
  bucketName: string;
  maxSizeMB?: number;
  onMetadataExtracted?: (metadata: any) => void;
}

export function useAudioUpload({
  bucketName = 'episodes', // Default to episodes bucket
  maxSizeMB = 200,
  onMetadataExtracted
}: UseAudioUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [metadata, setMetadata] = useState<any>(null);
  const { toast } = useToast();

  const uploadAudio = async (file: File): Promise<{ url: string | null; metadata: any | null }> => {
    // Check file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast({
        title: "Error",
        description: `File size exceeds ${maxSizeMB}MB limit.`,
        variant: "destructive",
      });
      return { url: null, metadata: null };
    }

    try {
      setIsUploading(true);

      // Extract metadata first
      const extractedMetadata = await extractAudioMetadata(file);
      setMetadata(extractedMetadata);
      
      if (onMetadataExtracted && extractedMetadata) {
        onMetadataExtracted(extractedMetadata);
      }

      // Check if the bucket exists, create it if not
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
      
      if (bucketsError) {
        console.error('Error checking buckets:', bucketsError);
        throw bucketsError;
      }
      
      const bucketExists = buckets.some(bucket => bucket.name === bucketName);
      
      if (!bucketExists) {
        console.log(`Creating ${bucketName} bucket...`);
        const { error: createError } = await supabase.storage.createBucket(bucketName, {
          public: true
        });
        
        if (createError) {
          console.error('Error creating bucket:', createError);
          throw createError;
        }
      }

      // Upload the file
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(fileName, file, {
          upsert: true,
          contentType: file.type
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(fileName);

      return { url: publicUrl, metadata: extractedMetadata };
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload audio file. Please try again.",
        variant: "destructive",
      });
      return { url: null, metadata: null };
    } finally {
      setIsUploading(false);
    }
  };

  const deleteAudio = async (audioUrl: string): Promise<boolean> => {
    try {
      setIsUploading(true);
      const fileName = audioUrl.split('/').pop();
      if (!fileName) return false;

      const { error } = await supabase.storage
        .from(bucketName)
        .remove([fileName]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Audio file deleted successfully",
      });
      return true;
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete audio file. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadAudio,
    deleteAudio,
    isUploading,
    metadata
  };
}
