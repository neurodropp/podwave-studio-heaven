
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { extractAudioMetadata } from "./upload/AudioMetadataExtractor";
import { UploadDropzone } from "./upload/UploadDropzone";
import { MetadataDisplay } from "./upload/MetadataDisplay";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface EpisodeMediaUploadProps {
  form: UseFormReturn<EpisodeFormValues>;
}

const ACCEPTED_FILE_TYPES = [
  "audio/mpeg",    // .mp3
  "audio/wave",    // .wav
  "audio/wav",     // .wav
  "audio/x-m4a",   // .m4a
  "audio/mp4"      // .m4a alternative mime type
];

interface PodcastOption {
  id: string;
  title: string;
  publisher_id: string;
  publisher_name?: string;
}

export function EpisodeMediaUpload({ form }: EpisodeMediaUploadProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const [showPodcastSelector, setShowPodcastSelector] = useState(false);

  // Fetch podcasts for dropdown selector
  const { data: podcasts = [] } = useQuery({
    queryKey: ['podcasts'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          id,
          title,
          publisher_id,
          publishers(name)
        `);
      
      if (error) throw error;
      
      return data?.map(podcast => ({
        id: podcast.id,
        title: podcast.title,
        publisher_id: podcast.publisher_id,
        publisher_name: Array.isArray(podcast.publishers) && podcast.publishers.length > 0 
          ? podcast.publishers[0].name 
          : undefined
      })) || [];
    }
  });

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an MP3, WAV, or M4A file.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setMetadataMessage(null);
    setShowPodcastSelector(false);

    // Create audio element to get duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    // Try to extract metadata
    const metadata = await extractAudioMetadata(file);
    let podcastFound = false;
    
    // Map metadata to form values
    if (metadata.title) {
      form.setValue('title', metadata.title);
    }
    
    // Try to find matching podcast in the database
    if (metadata.artist) {
      const matchingPodcast = podcasts.find(p => 
        p.title.toLowerCase() === metadata.artist?.toLowerCase()
      );
      
      if (matchingPodcast) {
        form.setValue('podcastId', matchingPodcast.id);
        podcastFound = true;
      } else {
        // If podcast not found in database, offer selection
        setShowPodcastSelector(true);
      }
    }
    
    // Season from album field
    if (metadata.album) {
      // Try to extract season number from album
      const seasonMatch = metadata.album.match(/(\d{1,2})/);
      if (seasonMatch) {
        form.setValue('season', parseInt(seasonMatch[1], 10));
      }
    }
    
    // Episode number from track number
    if (metadata.trackNumber) {
      form.setValue('episodeNumber', metadata.trackNumber);
    }
    
    // Set publish date if found
    if (metadata.publishDate) {
      form.setValue('publishDate', metadata.publishDate.toISOString());
    }
    
    // Build metadata info for display
    let metadataInfo = [];
    if (metadata.title) metadataInfo.push(`Title: ${metadata.title}`);
    if (metadata.artist) metadataInfo.push(`Podcast: ${metadata.artist}`);
    if (metadata.album) metadataInfo.push(`Season: ${metadata.album}`);
    if (metadata.trackNumber) metadataInfo.push(`Episode: ${metadata.trackNumber}`);
    if (metadata.publishDate) metadataInfo.push(`Date: ${metadata.publishDate.toLocaleDateString()}`);
    
    if (metadataInfo.length > 0) {
      setMetadataMessage(`Metadata extracted: ${metadataInfo.join(' | ')}`);
    }
    
    audio.addEventListener('loadedmetadata', () => {
      // Set duration in seconds
      form.setValue('duration', Math.round(audio.duration));
      form.setValue('fileSize', file.size);
      form.setValue('audioFile', file);
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
      
      toast({
        title: "File Uploaded Successfully",
        description: "Audio file processed and metadata extracted.",
      });
    });

    audio.addEventListener('error', () => {
      toast({
        title: "Error",
        description: "Failed to process audio file. Please try again with a different file.",
        variant: "destructive",
      });
      URL.revokeObjectURL(objectUrl);
      setIsLoading(false);
    });

    // Set the audio source to get metadata
    audio.src = objectUrl;
  };

  const handleDeleteFile = () => {
    form.setValue('audioFile', null);
    form.setValue('duration', undefined);
    form.setValue('fileSize', undefined);
    setMetadataMessage(null);
    setShowPodcastSelector(false);
  };
  
  const handlePodcastSelect = (podcastId: string) => {
    form.setValue('podcastId', podcastId);
    
    // Find the selected podcast
    const selectedPodcast = podcasts.find(p => p.id === podcastId);
    if (selectedPodcast) {
      toast({
        title: "Podcast Selected",
        description: `Selected podcast: ${selectedPodcast.title}`,
      });
    }
    
    setShowPodcastSelector(false);
  };

  const audioFile = form.watch('audioFile');
  const duration = form.watch('duration');
  const fileSize = form.watch('fileSize');

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="audioFile"
        render={({ field: { value, onChange, ...field } }) => (
          <FormItem>
            <FormLabel>Audio File</FormLabel>
            <FormControl>
              <div className="space-y-4">
                <UploadDropzone 
                  isLoading={isLoading} 
                  value={value} 
                  onFileSelect={handleFileUpload} 
                />

                {audioFile && !isLoading && (
                  <MetadataDisplay
                    audioFile={audioFile}
                    duration={duration}
                    fileSize={fileSize}
                    metadataMessage={metadataMessage}
                    onDeleteFile={handleDeleteFile}
                    showPodcastSelector={showPodcastSelector}
                    onPodcastSelect={handlePodcastSelect}
                    podcasts={podcasts}
                  />
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
