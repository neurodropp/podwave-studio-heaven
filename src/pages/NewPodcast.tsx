
import { Form } from "@/components/ui/form";
import { useNavigate } from "react-router-dom";
import { PodcastBasicInfo } from "@/components/podcast/PodcastBasicInfo";
import { PodcastMetadata } from "@/components/podcast/PodcastMetadata";
import { PodcastCoverArt } from "@/components/podcast/PodcastCoverArt";
import { PublisherSelect } from "@/components/podcast/PublisherSelect";
import { PodcastTeamForm } from "@/components/podcast/PodcastTeamForm";
import { PodcastFormSection } from "@/components/podcast/PodcastFormSection";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { Button } from "@/components/ui/button";
import { BackToDashboard } from "@/components/common/BackToDashboard";

const NewPodcast = () => {
  const navigate = useNavigate();
  const { form, handleSubmit, isSubmitting } = usePodcastForm();

  return (
    <div className="min-h-screen bg-gray-50 p-8" id="new-podcast-page">
      <div className="mx-auto max-w-3xl" id="new-podcast-container">
        <BackToDashboard id="new-podcast-back-btn" />

        <div className="mb-8" id="new-podcast-header">
          <h1 className="text-3xl font-bold text-gray-900">Create New Podcast</h1>
          <p className="mt-1 text-sm text-gray-500">
            Fill in the details below to create your new podcast
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8" id="new-podcast-form">
            <PodcastFormSection 
              title="Basic Information"
              description="These details will be visible to your listeners"
            >
              <div className="space-y-6">
                <PublisherSelect form={form} />
                <PodcastBasicInfo form={form} />
              </div>
            </PodcastFormSection>

            <PodcastFormSection
              title="Additional Information"
              description="Add metadata to help listeners find your podcast"
            >
              <PodcastMetadata form={form} />
            </PodcastFormSection>

            <PodcastFormSection
              title="Team & Credits"
              description="Add information about the team behind your podcast"
            >
              <PodcastTeamForm form={form} />
            </PodcastFormSection>

            <PodcastFormSection
              title="Cover Art"
              description="Upload artwork for your podcast"
            >
              <PodcastCoverArt form={form} />
            </PodcastFormSection>

            <div className="flex justify-end gap-4" id="new-podcast-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
                id="new-podcast-cancel-btn"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
                id="new-podcast-create-btn"
              >
                {isSubmitting ? "Creating..." : "Create Podcast"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default NewPodcast;
