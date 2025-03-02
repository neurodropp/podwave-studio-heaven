
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { EpisodeBasicInfo } from "@/components/episode/EpisodeBasicInfo";
import { EpisodeMetadata } from "@/components/episode/EpisodeMetadata";
import { EpisodeTeamForm } from "@/components/episode/EpisodeTeamForm";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";

interface EpisodeFormStepProps {
  episodeForm: UseFormReturn<EpisodeFormValues>;
  onSubmit: (values: EpisodeFormValues) => void;
  isSubmitting: boolean;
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

export function EpisodeFormStep({
  episodeForm,
  onSubmit,
  isSubmitting,
  onGoBack,
  inheritedValues
}: EpisodeFormStepProps) {
  return (
    <Form {...episodeForm}>
      <form onSubmit={episodeForm.handleSubmit(onSubmit)} className="space-y-8">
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
            onClick={onGoBack}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Upload
          </Button>
          <Button 
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating..." : "Create Episode"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
