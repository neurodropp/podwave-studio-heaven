import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SignUpForm } from "@/components/auth/SignUpForm";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const SignUp = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showExistingEmailDialog, setShowExistingEmailDialog] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (formData: {
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
    username: string;
  }) => {
    setIsLoading(true);
    try {
      // First check if the user already exists in profiles
      const { data: existingProfiles } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', formData.email);

      if (existingProfiles && existingProfiles.length > 0) {
        setShowExistingEmailDialog(true);
        setIsLoading(false);
        return;
      }

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            username: formData.username,
          },
        },
      });

      if (signUpError) {
        if (signUpError.message.includes("User already registered") || 
            signUpError.message.includes("user_already_exists")) {
          setShowExistingEmailDialog(true);
          return;
        }
        throw signUpError;
      }

      if (authData.user) {
        // Wait a moment for the trigger to create the profile
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Check if profile was created
        const { data: profiles } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id);

        if (!profiles || profiles.length === 0) {
          // Manually create profile if trigger didn't work
          const { error: createProfileError } = await supabase
            .from('profiles')
            .insert({
              id: authData.user.id,
              email: formData.email,
              first_name: formData.firstName,
              last_name: formData.lastName,
              username: formData.username,
            });

          if (createProfileError) throw createProfileError;
        }

        toast({
          title: "Success",
          description: "Account created successfully! Please check your email to verify your account.",
          duration: 5000,
        });
        navigate("/login");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToLogin = () => {
    navigate("/login");
    setShowExistingEmailDialog(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4 py-8">
      <div className="w-full max-w-md space-y-8 animate-fade-up mb-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            Create Account
          </h1>
          <p className="mt-2 text-sm font-bold bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent">
            Join PodWave Studio Heaven
          </p>
        </div>

        <SignUpForm onSubmit={handleSubmit} isLoading={isLoading} />

        <Button
          variant="ghost"
          className="gap-2 hover:bg-transparent hover:text-inherit p-0 m-0 justify-start"
          onClick={() => navigate("/login")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Button>

        <AlertDialog 
          open={showExistingEmailDialog} 
          onOpenChange={setShowExistingEmailDialog}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Account Already Exists</AlertDialogTitle>
              <AlertDialogDescription>
                An account with this email already exists. Would you like to log in instead?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowExistingEmailDialog(false)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleGoToLogin}>
                Go to Login
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default SignUp;