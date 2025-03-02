
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { UploadDropzone } from "@/components/episode/upload/UploadDropzone";
import { MetadataDisplay } from "@/components/episode/upload/MetadataDisplay";
import { useToast } from "@/components/ui/use-toast";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { extractAudioMetadata } from "@/components/episode/upload/AudioMetadataExtractor";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PodcastSelector } from "@/components/episode/upload/PodcastSelector";

interface EpisodeUploadStepProps {
  episodeForm: UseFormReturn<EpisodeFormValues>;
  onGoBack: () => void;
  onContinue: () => void;
}

export function EpisodeUploadStep({
  episodeForm,
  onGoBack,
  onContinue,
}: EpisodeUploadStepProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const [showPodcastSelector, setShowPodcastSelector] = useState(false);
  const { toast } = useToast();

  // Fetch podcasts for selection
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

    const ACCEPTED_FILE_TYPES = [
      "audio/mpeg",    // .mp3
      "audio/wave",    // .wav
      "audio/wav",     // .wav
      "audio/x-m4a",   // .m4a
      "audio/mp4"      // .mp4 alternative mime type
    ];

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
    console.log("Extracted metadata:", metadata);
    
    let podcastFound = false;
    
    // Map metadata to form values
    if (metadata.title) {
      console.log("Setting title to:", metadata.title);
      episodeForm.setValue('title', metadata.title);
    }
    
    // Try to find matching podcast in the database
    if (metadata.artist) {
      console.log("Looking for podcast match for artist:", metadata.artist);
      const matchingPodcast = podcasts.find(p => 
        p.title.toLowerCase() === metadata.artist?.toLowerCase()
      );
      
      if (matchingPodcast) {
        console.log("Found matching podcast:", matchingPodcast.title);
        episodeForm.setValue('podcastId', matchingPodcast.id);
        podcastFound = true;
        
        // Fetch additional podcast data
        fetchPodcastDetails(matchingPodcast.id);
      } else {
        // If podcast not found in database, offer selection
        console.log("No matching podcast found, showing selector");
        setShowPodcastSelector(true);
      }
    } else {
      setShowPodcastSelector(true);
    }
    
    // Season from album field
    if (metadata.album) {
      // Try to extract season number from album
      const seasonMatch = metadata.album.match(/(\d{1,2})/);
      if (seasonMatch) {
        const seasonNumber = parseInt(seasonMatch[1], 10);
        console.log("Setting season to:", seasonNumber);
        episodeForm.setValue('season', seasonNumber);
      }
    }
    
    // Episode number from track number
    if (metadata.trackNumber) {
      console.log("Setting episode number to:", metadata.trackNumber);
      episodeForm.setValue('episodeNumber', metadata.trackNumber);
    }
    
    // Set publish date if found
    if (metadata.publishDate) {
      console.log("Setting publish date to:", metadata.publishDate.toISOString());
      episodeForm.setValue('publishDate', metadata.publishDate.toISOString());
      episodeForm.setValue('publish_date', metadata.publishDate.toISOString());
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
      episodeForm.setValue('duration', Math.round(audio.duration));
      episodeForm.setValue('fileSize', file.size);
      episodeForm.setValue('audioFile', file);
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

  const fetchPodcastDetails = async (podcastId: string) => {
    try {
      const { data, error } = await supabase
        .from('podcasts')
        .select('*')
        .eq('id', podcastId)
        .single();
        
      if (error) throw error;
      
      if (data) {
        // Auto-fill team members from podcast
        if (data.host) episodeForm.setValue('host', data.host);
        if (data.editor) episodeForm.setValue('editor', data.editor);
        if (data.producer) episodeForm.setValue('producer', data.producer);
        if (data.sound_designer) episodeForm.setValue('sound_designer', data.sound_designer);
        if (data.sound_engineer) episodeForm.setValue('sound_engineer', data.sound_engineer);
        if (data.scriptwriter) episodeForm.setValue('scriptwriter', data.scriptwriter);
      }
    } catch (error) {
      console.error("Error fetching podcast details:", error);
    }
  };

  const handleDeleteFile = () => {
    episodeForm.setValue('audioFile', null);
    episodeForm.setValue('duration', undefined);
    episodeForm.setValue('fileSize', undefined);
    setMetadataMessage(null);
    setShowPodcastSelector(false);
  };
  
  const handlePodcastSelect = (podcastId: string) => {
    episodeForm.setValue('podcastId', podcastId);
    
    // Find the selected podcast
    const selectedPodcast = podcasts.find(p => p.id === podcastId);
    if (selectedPodcast) {
      toast({
        title: "Podcast Selected",
        description: `Selected podcast: ${selectedPodcast.title}`,
      });
      
      // Fetch podcast details to auto-fill team members
      fetchPodcastDetails(podcastId);
    }
    
    setShowPodcastSelector(false);
  };

  const audioFile = episodeForm.watch('audioFile');
  const duration = episodeForm.watch('duration');
  const fileSize = episodeForm.watch('fileSize');
  const podcastId = episodeForm.watch('podcastId');

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Upload Audio File</h3>
        <p className="text-sm text-gray-500">
          Start by uploading your episode audio file. We'll extract metadata to pre-fill your episode details.
        </p>
        
        <UploadDropzone 
          isLoading={isLoading} 
          value={audioFile} 
          onFileSelect={handleFileUpload} 
        />

        {showPodcastSelector && (
          <div className="mt-4">
            <PodcastSelector
              podcasts={podcasts}
              onPodcastSelect={handlePodcastSelect}
            />
          </div>
        )}

        {audioFile && !isLoading && (
          <MetadataDisplay
            audioFile={audioFile}
            duration={duration}
            fileSize={fileSize}
            metadataMessage={metadataMessage}
            onDeleteFile={handleDeleteFile}
          />
        )}
      </div>

      <div className="flex justify-between">
        <Button 
          type="button"
          variant="outline"
          onClick={onGoBack}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        
        {audioFile && !isLoading && podcastId && (
          <Button 
            type="button"
            onClick={onContinue}
          >
            Continue to Episode Details
          </Button>
        )}
      </div>
    </div>
  );
}
