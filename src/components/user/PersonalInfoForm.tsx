import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Save, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PersonalInfoFields } from "./PersonalInfoFields";
import { getOrCreateProfile, updateProfile } from "@/services/profileService";
import { checkUsernameAvailability } from "@/utils/validation";

interface PersonalInfoFormProps {
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
}

export function PersonalInfoForm({
  isEditing,
  onEdit,
  onCancel,
}: PersonalInfoFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    username: "",
  });
  const [loading, setLoading] = useState(false);
  const [currentUsername, setCurrentUsername] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast({
            title: "Error",
            description: "No user found",
            variant: "destructive",
          });
          return;
        }

        const profile = await getOrCreateProfile(user.id, user.email || '');
        
        setFormData({
          first_name: profile.first_name || "",
          last_name: profile.last_name || "",
          email: profile.email || "",
          username: profile.username || "",
        });
        setCurrentUsername(profile.username || "");
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast({
          title: "Error",
          description: "Failed to fetch user data",
          variant: "destructive",
        });
      }
    };

    fetchUserData();
  }, [toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Only check username availability if it has changed
      if (formData.username !== currentUsername) {
        const isAvailable = await checkUsernameAvailability(formData.username);
        if (!isAvailable) {
          toast({
            title: "Error",
            description: "Username is already taken. Please choose another one.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
      }

      await updateProfile(user.id, formData);

      toast({
        title: "Success",
        description: "Your profile has been updated.",
      });
      setCurrentUsername(formData.username);
      onCancel();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Personal Information</h2>
        {!isEditing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEdit}
            className="gap-2"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="gap-2"
              disabled={loading}
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-2" disabled={loading}>
              <Save className="h-4 w-4" />
              Save
            </Button>
          </div>
        )}
      </div>

      <PersonalInfoFields
        formData={formData}
        onChange={handleChange}
        disabled={!isEditing || loading}
      />
    </form>
  );
}