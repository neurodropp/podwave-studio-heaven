
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { PasswordForm } from "./PasswordForm";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const deleteAuthUser = async (uid: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { uid }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "User authentication record deleted successfully.",
      });
      
      return data;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user authentication record.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // First sign out the user
      await supabase.auth.signOut();

      // Delete all user's publishers (this will cascade delete podcasts and episodes)
      const { error: deleteError } = await supabase
        .from('publishers')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      // Delete the user's profile
      const { error: profileDeleteError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);

      if (profileDeleteError) throw profileDeleteError;

      // Delete the auth user using our Edge Function
      await deleteAuthUser(user.id);

      toast({
        title: "Account Deleted",
        description: "Your account has been successfully deleted.",
      });

      // Redirect to home page
      navigate("/");
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({
        title: "Error",
        description: "Failed to delete account. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PersonalInfoForm
        isEditing={isEditing}
        onEdit={onEdit}
        onCancel={onCancel}
      />
      
      <Separator className="my-6" />
      
      <PasswordForm />

      <Separator className="my-6" />

      <div className="pt-2">
        <h2 className="text-xl font-semibold text-red-600 mb-4">Danger Zone</h2>
        <div className="rounded-lg border border-red-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Delete Account</h3>
              <p className="text-sm text-gray-500">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </Button>
          </div>
        </div>
      </div>

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        description="Are you sure you want to delete your account? This will permanently delete all your publishers, podcasts, episodes, and profile information. This action cannot be undone."
      />
    </div>
  );
}
