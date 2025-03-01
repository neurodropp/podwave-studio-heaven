

import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface CompleteStepProps {
  onViewEpisode: () => void;
  onReturnToDashboard: () => void;
}

export function CompleteStep({ onViewEpisode, onReturnToDashboard }: CompleteStepProps) {
  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-col items-center justify-center py-6 pb-2">
        <CheckCircle2 className="w-16 h-16 text-pink-DEFAULT mb-4" />
        <h2 className="text-2xl font-bold">Content Created Successfully!</h2>
        <p className="text-gray-600 mt-2">Your episode has been created and is ready to publish.</p>
      </CardHeader>
      
      <CardContent className="py-6">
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
      </CardContent>
    </Card>
  );
}

