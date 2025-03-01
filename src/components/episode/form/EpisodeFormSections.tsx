
import { UseFormReturn } from "react-hook-form";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMediaUpload } from "@/components/episode/EpisodeMediaUpload";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeCoverArt } from "@/components/episode/EpisodeCoverArt";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { EpisodeFormValues } from "@/pages/NewEpisode";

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
    <>
      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Basic Information</h2>
          <p className="text-sm text-gray-500">
            Enter the main details of your episode
          </p>
        </div>
        <EpisodeBasicInfo form={form} />
      </div>

      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Media</h2>
          <p className="text-sm text-gray-500">
            Upload your episode audio file and cover art
          </p>
        </div>
        <div className="space-y-6">
          <EpisodeMediaUpload form={form} />
          <EpisodeCoverArt form={form} podcastId={podcastId} />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Additional Information</h2>
          <p className="text-sm text-gray-500">
            Add metadata to help listeners find your episode
          </p>
        </div>
        <EpisodeMetadata form={form} />
      </div>

      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Team & Credits</h2>
          <p className="text-sm text-gray-500">
            Add information about the people involved in creating this episode
          </p>
        </div>
        <EpisodeTeamForm 
          form={form}
          inheritedValues={inheritedValues}
        />
      </div>
    </>
  );
}
