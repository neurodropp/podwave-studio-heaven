
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

interface FormActionsProps {
  isSubmitting: boolean;
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  isEditMode?: boolean;
}

export function FormActions({
  isSubmitting,
  onCancel,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  isEditMode = false
}: FormActionsProps) {
  return (
    <div className="flex justify-end gap-4">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      <Button 
        type="submit"
        disabled={isSubmitting}
        className="flex items-center gap-2"
      >
        <Save className="h-4 w-4" />
        {isSubmitting ? "Saving..." : isEditMode ? submitLabel : submitLabel || "Create"}
      </Button>
    </div>
  );
}
