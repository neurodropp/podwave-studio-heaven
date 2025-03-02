
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ReactNode } from "react";
import { WizardProgressBar } from "@/components/wizard/WizardProgressBar";
import { Step } from "@/hooks/useWizardState";

interface WizardLayoutProps {
  children: ReactNode;
  currentStep: Step;
}

export function WizardLayout({ children, currentStep }: WizardLayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Content Wizard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Follow the steps below to publish new content
          </p>
        </div>

        <WizardProgressBar currentStep={currentStep} />

        <div className="space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
}
