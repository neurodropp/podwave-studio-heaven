
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

interface CompleteStepProps {
  onViewEpisode: () => void;
  onReturnToDashboard: () => void;
}

export function CompleteStep({ onViewEpisode, onReturnToDashboard }: CompleteStepProps) {
  return (
    <div className="p-6 bg-white rounded-lg shadow space-y-6 text-center">
      <div className="flex flex-col items-center justify-center py-6">
        <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
        <h2 className="text-2xl font-bold">Content Created Successfully!</h2>
        <p className="text-gray-600 mt-2">Your episode has been created and is ready to publish.</p>
      </div>
      
      <div className="flex justify-center space-x-4">
        <Button
          variant="outline"
          onClick={onReturnToDashboard}
        >
          Return to Dashboard
        </Button>
        <Button onClick={onViewEpisode}>
          View Episode
        </Button>
      </div>
    </div>
  );
}
