
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { generateMediaFilePath } from "@/lib/utils";

export type FileUploadType = 'publisher-image' | 'podcast-cover' | 'episode-audio' | 'episode-image';

interface UseFileUploadOptions {
  publisherSlug: string;
  fileType: FileUploadType;
  podcastSlug?: string;
  episodeSlug?: string;
  onSuccess?: (url: string, filePath: string) => void;
  onError?: (error: Error) => void;
}

export function useFileUpload({
  publisherSlug,
  fileType,
  podcastSlug,
  episodeSlug,
  onSuccess,
  onError
}: UseFileUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!file) return null;
    
    try {
      setIsUploading(true);
      
      // In case we don't have a slug yet (e.g. when creating a new entity)
      // Generate temp slugs for path generation
      const tempPublisherSlug = publisherSlug || 'temp-publisher';
      const tempPodcastSlug = podcastSlug || 'temp-podcast';
      const tempEpisodeSlug = episodeSlug || 'temp-episode';
      
      // Generate the file path according to our structure
      const filePath = generateMediaFilePath({
        publisherSlug: tempPublisherSlug,
        fileType,
        fileName: file.name,
        podcastSlug: tempPodcastSlug,
        episodeSlug: tempEpisodeSlug
      });
      
      // Upload to the media bucket using the generated path
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);
      
      if (onSuccess) {
        onSuccess(publicUrl, filePath);
      }
      
      toast({
        title: "Upload successful",
        description: "Your file has been uploaded successfully."
      });
      
      return publicUrl;
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error.message || "An error occurred while uploading the file.",
        variant: "destructive",
      });
      
      if (onError) {
        onError(error);
      }
      
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const deleteFile = async (filePath: string): Promise<boolean> => {
    try {
      setIsUploading(true);
      
      const { error } = await supabase.storage
        .from('media')
        .remove([filePath]);

      if (error) {
        throw error;
      }
      
      toast({
        title: "File deleted",
        description: "The file has been removed successfully."
      });
      
      return true;
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        title: "Delete failed",
        description: error.message || "An error occurred while deleting the file.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    deleteFile,
    isUploading
  };
}
