
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const BackToDashboard = () => {
  const navigate = useNavigate();

  return (
    <Button
      id="BackToDashboardButton"
      variant="outline"
      onClick={() => navigate("/dashboard")}
      className="mb-6 bg-white text-black border-gray-400 hover:bg-black hover:text-white hover:border-black transition-colors"
    >
      <ArrowLeft id="BackArrowIcon" className="h-4 w-4 mr-2" />
      <span id="BackButtonText">Back to Dashboard</span>
    </Button>
  );
};
