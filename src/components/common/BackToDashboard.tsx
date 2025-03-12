
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BackToDashboardProps {
  className?: string;
  id?: string;
}

export function BackToDashboard({ className = "", id = "back-to-dashboard-btn" }: BackToDashboardProps) {
  const navigate = useNavigate();
  
  return (
    <Button
      variant="ghost"
      onClick={() => navigate("/dashboard")}
      className={`mb-6 ${className}`}
      id={id}
    >
      <ArrowLeft className="mr-2 h-4 w-4" />
      Back to Dashboard
    </Button>
  );
}
