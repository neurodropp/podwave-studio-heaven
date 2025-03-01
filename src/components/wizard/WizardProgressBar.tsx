
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

type Step = "publisher" | "podcast" | "episode" | "complete";

interface WizardProgressBarProps {
  currentStep: Step;
}

export function WizardProgressBar({ currentStep }: WizardProgressBarProps) {
  return (
    <div className="mb-10">
      <div className="flex justify-between items-center">
        <div className="flex flex-col items-center">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center",
            currentStep === "publisher" ? "bg-primary text-white" : 
            currentStep === "podcast" || currentStep === "episode" || currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
          )}>
            {currentStep === "publisher" ? "1" : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <span className="text-xs mt-1">Publisher</span>
        </div>
        <div className={cn("flex-1 h-1 mx-2", 
          currentStep === "podcast" || currentStep === "episode" || currentStep === "complete" ? "bg-green-500" : "bg-gray-200"
        )} />
        <div className="flex flex-col items-center">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center",
            currentStep === "podcast" ? "bg-primary text-white" : 
            currentStep === "episode" || currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
          )}>
            {currentStep === "podcast" || currentStep === "publisher" ? "2" : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <span className="text-xs mt-1">Podcast</span>
        </div>
        <div className={cn("flex-1 h-1 mx-2", 
          currentStep === "episode" || currentStep === "complete" ? "bg-green-500" : "bg-gray-200"
        )} />
        <div className="flex flex-col items-center">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center",
            currentStep === "episode" ? "bg-primary text-white" : 
            currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-200"
          )}>
            {currentStep === "episode" || currentStep === "publisher" || currentStep === "podcast" ? "3" : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <span className="text-xs mt-1">Episode</span>
        </div>
      </div>
    </div>
  );
}
