
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface EntityErrorStateProps {
  title: string;
  message: string;
  returnPath?: string;
  returnLabel?: string;
}

export const EntityErrorState = ({ 
  title, 
  message, 
  returnPath = "/dashboard", 
  returnLabel = "Return to Dashboard" 
}: EntityErrorStateProps) => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{title}</h1>
        <p className="text-gray-600 mb-6">{message}</p>
        <Button
          onClick={() => navigate(returnPath)}
          variant="link"
          className="text-blue-600 hover:text-blue-800"
        >
          {returnLabel}
        </Button>
      </div>
    </div>
  );
};
