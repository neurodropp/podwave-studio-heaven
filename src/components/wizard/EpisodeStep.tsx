
import { useState } from "react";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { type EpisodeFormValues } from "@/types/podcast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { UploadDropzone } from "@/components/episode/upload/UploadDropzone";
import { useToast } from "@/components/ui/use-toast";
import { extractAudioMetadata } from "@/components/episode/upload/AudioMetadataExtractor";
import { MetadataDisplay } from "@/components/episode/upload/MetadataDisplay";

interface EpisodeStepProps {
  episodeForm: any;
  onSubmitEpisode: (values: EpisodeFormValues) => void;
  isCreatingEpisode: boolean;
  onGoBack: () => void;
  inheritedValues?: {
    host?: string;
    editor?: string;
    producer?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
}

export function EpisodeStep({
  episodeForm,
  onSubmitEpisode,
  isCreatingEpisode,
  onGoBack,
  inheritedValues
}: EpisodeStepProps) {
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const { toast } = useToast();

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

    // Create audio element to get duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    
    // Try to extract metadata
    const metadata = await extractAudioMetadata(file);
    
    // Map metadata to form values
    if (metadata.title) {
      episodeForm.setValue('title', metadata.title);
    }
    
    // Season from album field
    if (metadata.album) {
      // Try to extract season number from album
      const seasonMatch = metadata.album.match(/(\d{1,2})/);
      if (seasonMatch) {
        episodeForm.setValue('season', parseInt(seasonMatch[1], 10));
      }
    }
    
    // Episode number from track number
    if (metadata.trackNumber) {
      episodeForm.setValue('episodeNumber', metadata.trackNumber);
    }
    
    // Set publish date if found
    if (metadata.publishDate) {
      episodeForm.setValue('publishDate', metadata.publishDate.toISOString());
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
      
      // Show the form after metadata is extracted
      setShowForm(true);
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
    episodeForm.setValue('audioFile', null);
    episodeForm.setValue('duration', undefined);
    episodeForm.setValue('fileSize', undefined);
    setMetadataMessage(null);
    setShowForm(false);
  };

  const audioFile = episodeForm.watch('audioFile');
  const duration = episodeForm.watch('duration');
  const fileSize = episodeForm.watch('fileSize');

  return (
    <Card className="shadow-md">
      <CardHeader>
        <h2 className="text-xl font-semibold">Create Episode</h2>
        <p className="text-gray-600">Create a new episode for your podcast</p>
      </CardHeader>
      
      <CardContent>
        {!showForm ? (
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

              {audioFile && !isLoading && (
                <MetadataDisplay
                  audioFile={audioFile}
                  duration={duration}
                  fileSize={fileSize}
                  metadataMessage={metadataMessage}
                  onDeleteFile={handleDeleteFile}
                  showPodcastSelector={false}
                  onPodcastSelect={() => {}}
                  podcasts={[]}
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
              
              {audioFile && !isLoading && (
                <Button 
                  type="button"
                  onClick={() => setShowForm(true)}
                >
                  Continue to Episode Details
                </Button>
              )}
            </div>
          </div>
        ) : (
          <Form {...episodeForm}>
            <form onSubmit={episodeForm.handleSubmit(onSubmitEpisode)} className="space-y-8">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Episode Details</h3>
                <EpisodeBasicInfo form={episodeForm} />
              </div>

              <Separator />

              <div className="space-y-6">
                <h3 className="text-lg font-medium">Metadata</h3>
                <EpisodeMetadata form={episodeForm} />
              </div>

              <Separator />
              
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Team & Credits</h3>
                <EpisodeTeamForm form={episodeForm} inheritedValues={inheritedValues} />
              </div>

              <div className="flex justify-between space-x-4">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Upload
                </Button>
                <Button 
                  type="submit"
                  disabled={isCreatingEpisode}
                >
                  {isCreatingEpisode ? "Creating..." : "Create Episode"}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
