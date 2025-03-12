
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";

export interface PodcastOption {
  id: string;
  title: string;
  publisher_id?: string;
  publisher_name?: string;
}

export interface UseEpisodeUploadProps {
  form: UseFormReturn<EpisodeFormValues>; 
  podcasts: PodcastOption[];
  onMetadataExtracted?: (hasMetadata: boolean) => void;
  publisherSlug?: string;
  podcastSlug?: string;
}

export interface UseEpisodeUploadReturn {
  isLoading: boolean;
  metadataMessage: string | null;
  showPodcastSelector: boolean;
  handleFileUpload: (file: File) => Promise<void>;
  handleDeleteFile: () => void;
  handlePodcastSelect: (podcastId: string) => void;
  hasExtractedMetadata: boolean;
  extendedMetadata: Record<string, any>;
}
