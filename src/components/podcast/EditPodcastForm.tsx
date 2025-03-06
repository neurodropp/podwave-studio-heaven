
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { PodcastBasicInfo } from "./PodcastBasicInfo";
import { PodcastMetadata } from "./PodcastMetadata";
import { PodcastCoverArt } from "./PodcastCoverArt";
import { PublisherSelect } from "./PublisherSelect";
import { PodcastTeamForm } from "./PodcastTeamForm";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";
import { useNavigate, useParams } from "react-router-dom";

interface EditPodcastFormProps {
  form: UseFormReturn<PodcastFormValues>;
  onSubmit: (values: PodcastFormValues) => void;
  isSubmitting: boolean;
  podcastId: string;
}

export const EditPodcastForm = ({ form, onSubmit, isSubmitting, podcastId }: EditPodcastFormProps) => {
  const navigate = useNavigate();
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, podcastSlug } = params;
  
  // Determine if we're using slug-based URLs
  const useSlugUrls = !!(publisherSlug && podcastSlug);
  
  const handleCancel = () => {
    if (useSlugUrls) {
      navigate(`/dashboard/${publisherSlug}/${podcastSlug}`);
    } else {
      navigate(`/podcast/${podcastId}`);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="rounded-lg border bg-card p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Basic Information</h2>
            <p className="text-sm text-gray-500">
              These details will be visible to your listeners
            </p>
          </div>
          <div className="space-y-6">
            <PublisherSelect form={form} />
            <PodcastBasicInfo form={form} />
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Additional Information</h2>
            <p className="text-sm text-gray-500">
              Add metadata to help listeners find your podcast
            </p>
          </div>
          <PodcastMetadata form={form} />
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Team & Credits</h2>
            <p className="text-sm text-gray-500">
              Add information about the team behind your podcast
            </p>
          </div>
          <PodcastTeamForm form={form} />
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Cover Art</h2>
            <p className="text-sm text-gray-500">
              Upload artwork for your podcast
            </p>
          </div>
          <PodcastCoverArt form={form} />
        </div>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
