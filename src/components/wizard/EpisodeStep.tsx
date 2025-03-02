
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EpisodeUploadStep } from "./episode/EpisodeUploadStep";
import { EpisodeFormStep } from "./episode/EpisodeFormStep";
import { type EpisodeFormValues } from "@/hooks/useWizardState";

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

  return (
    <Card className="shadow-md">
      <CardHeader>
        <h2 className="text-xl font-semibold">Create Episode</h2>
        <p className="text-gray-600">Create a new episode for your podcast</p>
      </CardHeader>
      
      <CardContent>
        {!showForm ? (
          <EpisodeUploadStep 
            episodeForm={episodeForm}
            onGoBack={onGoBack}
            onContinue={() => setShowForm(true)}
          />
        ) : (
          <EpisodeFormStep 
            episodeForm={episodeForm}
            onSubmit={onSubmitEpisode}
            isSubmitting={isCreatingEpisode}
            onGoBack={() => setShowForm(false)}
            inheritedValues={inheritedValues}
          />
        )}
      </CardContent>
    </Card>
  );
}
