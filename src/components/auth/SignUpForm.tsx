import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { validateSignupForm, checkUsernameAvailability, checkEmailAvailability } from "@/utils/validation";
import { useToast } from "@/hooks/use-toast";
import { SignUpFormFields } from "./SignUpFormFields";

interface SignUpFormProps {
  onSubmit: (formData: {
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
    username: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export const SignUpForm = ({ onSubmit, isLoading }: SignUpFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    username: "",
  });
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [isEmailAvailable, setIsEmailAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const checkUsername = async () => {
      if (formData.username.length < 3) {
        setIsUsernameAvailable(null);
        return;
      }

      setIsCheckingUsername(true);
      try {
        const isAvailable = await checkUsernameAvailability(formData.username);
        setIsUsernameAvailable(isAvailable);
      } catch (error) {
        console.error('Error checking username:', error);
        setIsUsernameAvailable(null);
      } finally {
        setIsCheckingUsername(false);
      }
    };

    const debounceTimer = setTimeout(checkUsername, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData.username]);

  useEffect(() => {
    const checkEmail = async () => {
      if (!formData.email || !formData.email.includes('@')) {
        setIsEmailAvailable(null);
        return;
      }

      setIsCheckingEmail(true);
      try {
        const isAvailable = await checkEmailAvailability(formData.email);
        setIsEmailAvailable(isAvailable);
      } catch (error) {
        console.error('Error checking email:', error);
        setIsEmailAvailable(null);
      } finally {
        setIsCheckingEmail(false);
      }
    };

    const debounceTimer = setTimeout(checkEmail, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData.email]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const errors = validateSignupForm(formData);
      if (errors.length > 0) {
        toast({
          title: "Validation Error",
          description: errors.join("\n"),
          variant: "destructive",
        });
        return;
      }
      if (!isUsernameAvailable) {
        toast({
          title: "Username Error",
          description: "This username is already taken. Please choose a different one.",
          variant: "destructive",
        });
        return;
      }
      if (!isEmailAvailable) {
        toast({
          title: "Email Error",
          description: "This email is already registered. Please use a different one or try logging in.",
          variant: "destructive",
        });
        return;
      }
      await onSubmit(formData);
    } catch (error: any) {
      if (error.message?.includes("User already registered") || 
          error.message?.includes("user_already_exists")) {
        toast({
          title: "Account Already Exists",
          description: "An account with this email already exists. Please log in instead.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SignUpFormFields
          formData={formData}
          handleChange={handleChange}
          isCheckingUsername={isCheckingUsername}
          isUsernameAvailable={isUsernameAvailable}
          isCheckingEmail={isCheckingEmail}
          isEmailAvailable={isEmailAvailable}
        />

        <Button
          type="submit"
          className="w-full bg-zinc-900 hover:bg-zinc-800 text-white"
          disabled={isLoading || !isUsernameAvailable || !isEmailAvailable}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Create Account
        </Button>
      </form>
    </Card>
  );
};