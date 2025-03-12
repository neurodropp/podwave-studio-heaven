import { useRef } from "react";
import { FileUpload } from "@/components/shared/FileUpload";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getPodcastAndPublisherSlugs } from "@/hooks/episode-upload/podcastUtils";

interface AudioFileUploadProps {
  podcastId: string | null;
  episodeSlug?: string;
  currentUrl: string | null;
  onFileChange: (url: string | null, file?: File) => void;
  audioFile: File | null;
}

export function AudioFileUpload({
  podcastId,
  episodeSlug = 'new-episode',
  currentUrl,
  onFileChange,
  audioFile
}: AudioFileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Query to get the publisher and podcast slugs
  const { data: slugs, isLoading: isLoadingSlugs } = useQuery({
    queryKey: ["podcast-slugs", podcastId],
    queryFn: async () => {
      if (!podcastId) return { publisherSlug: 'new-publisher', podcastSlug: 'new-podcast' };
      return getPodcastAndPublisherSlugs(podcastId);
    },
    enabled: !!podcastId,
  });
  
  const publisherSlug = slugs?.publisherSlug || 'new-publisher';
  const podcastSlug = slugs?.podcastSlug || 'new-podcast';

  const handleUploadedFile = (url: string | null, filePath?: string) => {
    if (!url) {
      onFileChange(null);
      return;
    }
    
    // We're handling this differently since we need to keep the File object
    // for metadata extraction, not just the URL
    onFileChange(url);
  };

  return (
    <FileUpload
      publisherSlug={publisherSlug}
      fileType="episode-audio"
      podcastSlug={podcastSlug}
      episodeSlug={episodeSlug}
      currentUrl={currentUrl}
      onFileChange={handleUploadedFile}
      accept="audio/mp3,audio/wav,audio/mpeg,audio/x-m4a"
      previewSize="lg"
    />
  );
}
