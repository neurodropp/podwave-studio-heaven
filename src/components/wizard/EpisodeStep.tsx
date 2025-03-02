
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { type EpisodeFormValues } from "@/types/podcast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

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
  return (
    <Card className="shadow-md">
      <CardHeader>
        <h2 className="text-xl font-semibold">Create Episode</h2>
        <p className="text-gray-600">Create a new episode for your podcast</p>
      </CardHeader>
      
      <CardContent>
        <Form {...episodeForm}>
          <form onSubmit={episodeForm.handleSubmit(onSubmitEpisode)} className="space-y-8">
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Episode Details</h3>
              <EpisodeBasicInfo form={episodeForm} />
            </div>

            <Separator />

            <div className="space-y-6">
              <h3 className="text-lg font-medium">Media</h3>
              <EpisodeMediaUpload form={episodeForm} />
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

            <div className="flex justify-end space-x-4">
              <Button 
                type="button"
                variant="outline"
                onClick={onGoBack}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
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
      </CardContent>
    </Card>
  );
}
