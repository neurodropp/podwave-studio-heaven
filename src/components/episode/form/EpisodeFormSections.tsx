
import { UseFormReturn } from "react-hook-form";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeCoverArt } from "@/components/episode/EpisodeCoverArt";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface EpisodeFormSectionsProps {
  form: UseFormReturn<EpisodeFormValues>;
  podcastId?: string;
  inheritedValues?: {
    host?: string;
    editor?: string;
    producer?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
}

export function EpisodeFormSections({ 
  form, 
  podcastId, 
  inheritedValues 
}: EpisodeFormSectionsProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Basic Information</h2>
          <p className="text-sm text-gray-500">
            Enter the main details of your episode
          </p>
        </CardHeader>
        <CardContent>
          <EpisodeBasicInfo form={form} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Media</h2>
          <p className="text-sm text-gray-500">
            Upload your episode audio file and cover art
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <EpisodeMediaUpload form={form} />
          <EpisodeCoverArt form={form} podcastId={podcastId} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Additional Information</h2>
          <p className="text-sm text-gray-500">
            Add metadata to help listeners find your episode
          </p>
        </CardHeader>
        <CardContent>
          <EpisodeMetadata form={form} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Team & Credits</h2>
          <p className="text-sm text-gray-500">
            Add information about the people involved in creating this episode
          </p>
        </CardHeader>
        <CardContent>
          <EpisodeTeamForm 
            form={form}
            inheritedValues={inheritedValues}
          />
        </CardContent>
      </Card>
    </div>
  );
}
