
import { Loader2 } from "lucide-react";

interface EntityLoadingStateProps {
  message?: string;
  className?: string;
  minHeight?: boolean;
}

export const EntityLoadingState = ({ 
  message = "Loading...", 
  className = "",
  minHeight = true 
}: EntityLoadingStateProps) => {
  return (
    <div className={`${minHeight ? 'min-h-screen' : ''} bg-gray-50 p-8 flex items-center justify-center ${className}`}>
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
};
