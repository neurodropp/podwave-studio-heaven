
import { Loader2 } from "lucide-react";

interface EntityLoadingStateProps {
  message?: string;
}

export const EntityLoadingState = ({ message = "Loading..." }: EntityLoadingStateProps) => {
  return (
    <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
};
