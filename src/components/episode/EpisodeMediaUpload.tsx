
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { Loader2, Upload, X } from "lucide-react";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { cn } from "@/lib/utils";
import * as musicMetadata from 'music-metadata-browser';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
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

  const parseDate = (dateStr: string | undefined): Date | null => {
    if (!dateStr) return null;
    
    // Try to parse various date formats
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date;
    }
    
    // Try to parse DD/MM/YYYY format
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // Months are 0-indexed
      const year = parseInt(parts[2], 10);
      const newDate = new Date(year, month, day);
      if (!isNaN(newDate.getTime())) {
        return newDate;
      }
    }
    
    return null;
  };

  const extractMetadata = async (file: File) => {
    try {
      const metadata = await musicMetadata.parseBlob(file);
      console.log('Extracted metadata:', metadata);
      
      // Extract common metadata
      const { common, format } = metadata;
      
      // Map ID3 tags according to the specified format
      // title = podcast episode name
      if (common.title) {
        form.setValue('title', common.title);
      }
      
      // artist = podcast name
      // Try to find matching podcast in the database
      let podcastFound = false;
      if (common.artist) {
        const matchingPodcast = podcasts.find(p => 
          p.title.toLowerCase() === common.artist?.toLowerCase()
        );
        
        if (matchingPodcast) {
          form.setValue('podcastId', matchingPodcast.id);
          podcastFound = true;
        } else {
          // If podcast not found in database, offer selection
          setShowPodcastSelector(true);
        }
      }
      
      // album = season number (2 digits)
      if (common.album) {
        // Try to extract season number from album
        const seasonMatch = common.album.match(/(\d{1,2})/);
        if (seasonMatch) {
          form.setValue('season', parseInt(seasonMatch[1], 10));
        }
      }
      
      // track number = episode number (3 digits)
      if (common.track.no) {
        form.setValue('episodeNumber', common.track.no);
      }
      
      // Handle publish date from date created or copyright
      let publishDate = null;
      if (common.date) {
        publishDate = parseDate(common.date);
      }
      
      // Fall back to copyright date if date not found
      if (!publishDate && common.copyright) {
        // Extract year from copyright string (e.g., "© 2023")
        const yearMatch = common.copyright.match(/\d{4}/);
        if (yearMatch) {
          const year = parseInt(yearMatch[0], 10);
          publishDate = new Date(year, 0, 1); // Default to January 1st
        }
      }
      
      if (publishDate) {
        form.setValue('publishDate', publishDate.toISOString());
      }
      
      // Build metadata info for display
      let metadataInfo = [];
      if (common.title) metadataInfo.push(`Title: ${common.title}`);
      if (common.artist) metadataInfo.push(`Podcast: ${common.artist}`);
      if (common.album) metadataInfo.push(`Season: ${common.album}`);
      if (common.track.no) metadataInfo.push(`Episode: ${common.track.no}`);
      if (publishDate) metadataInfo.push(`Date: ${publishDate.toLocaleDateString()}`);
      
      if (metadataInfo.length > 0) {
        setMetadataMessage(`Metadata extracted: ${metadataInfo.join(' | ')}`);
      }
      
      return podcastFound;
    } catch (error) {
      console.error('Error extracting metadata:', error);
      return false;
    }
  };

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
    const podcastFound = await extractMetadata(file);
    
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
                <label 
                  className={cn(
                    "flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors",
                    value && "border-primary"
                  )}
                  htmlFor="audio-upload"
                >
                  <div className="text-center">
                    {isLoading ? (
                      <>
                        <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
                        <p className="mt-2 text-sm text-gray-500">
                          Processing audio file...
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">
                          Upload MP3, WAV, or M4A file (max 200MB)
                        </p>
                      </>
                    )}
                  </div>
                </label>

                {audioFile && !isLoading && (
                  <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">File Information</p>
                        <p className="text-sm text-gray-500">Name: {audioFile.name}</p>
                        {duration && (
                          <p className="text-sm text-gray-500">
                            Duration: {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
                          </p>
                        )}
                        {fileSize && (
                          <p className="text-sm text-gray-500">Size: {formatBytes(fileSize)}</p>
                        )}
                        {metadataMessage && (
                          <p className="text-sm text-emerald-600">{metadataMessage}</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleDeleteFile}
                        className="h-8 w-8"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {showPodcastSelector && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm font-medium mb-2">Select Podcast</p>
                        <p className="text-xs text-gray-500 mb-2">
                          The podcast name from the audio file metadata couldn't be matched.
                          Please select the correct podcast:
                        </p>
                        <Select onValueChange={handlePodcastSelect}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a podcast" />
                          </SelectTrigger>
                          <SelectContent>
                            {podcasts.map((podcast) => (
                              <SelectItem key={podcast.id} value={podcast.id}>
                                {podcast.title} {podcast.publisher_name ? `(${podcast.publisher_name})` : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                <Input
                  id="audio-upload"
                  type="file"
                  accept=".mp3,.wav,.m4a"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file);
                    }
                  }}
                  {...field}
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
