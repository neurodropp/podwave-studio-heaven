
import { ReactNode } from "react";
import { WizardProgressBar } from "@/components/wizard/WizardProgressBar";
import { Step } from "@/hooks/useWizardState";
import { BackToDashboard } from "@/components/common/BackToDashboard";

interface WizardLayoutProps {
  children: ReactNode;
  currentStep: Step;
}

export function WizardLayout({
  children,
  currentStep
}: WizardLayoutProps) {
  return (
    <div className="min-h-screen bg-background p-8" id="wizard-layout">
      <div className="mx-auto max-w-3xl" id="wizard-container">
        <BackToDashboard id="wizard-back-btn" />

        <div className="mb-8" id="wizard-header">
          <h1 className="text-3xl font-bold text-foreground">Content Wizard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Follow the steps below to publish new content
          </p>
        </div>

        <WizardProgressBar currentStep={currentStep} />

        <div className="space-y-6 backend-card" id="wizard-content">
          {children}
        </div>
      </div>
    </div>
  );
}
