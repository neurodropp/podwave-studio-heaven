import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { PasswordForm } from "./PasswordForm";

interface UserAccountFormProps {
  isEditing: boolean;
  onSave: (data: any) => void;
  onEdit: () => void;
  onCancel: () => void;
}

export function UserAccountForm({
  isEditing,
  onEdit,
  onCancel,
}: UserAccountFormProps) {
  return (
    <div className="space-y-6">
      <PersonalInfoForm
        isEditing={isEditing}
        onEdit={onEdit}
        onCancel={onCancel}
      />
      
      <Separator />
      
      <PasswordForm />
    </div>
  );
}