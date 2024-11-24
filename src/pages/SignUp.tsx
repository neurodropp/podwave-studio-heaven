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
        const errorBody = typeof signUpError.message === 'string' 
          ? JSON.parse(signUpError.message)
          : signUpError;

        if (errorBody.code === "user_already_exists" || 
            signUpError.message === "User already registered") {
          toast({
            title: "Account Already Exists",
            description: (
              <div className="space-y-2">
                <p>An account with this email already exists.</p>
                <Button 
                  variant="outline" 
                  onClick={() => navigate("/recover-credentials")}
                  className="w-full"
                >
                  Recover Credentials
                </Button>
              </div>
            ),
            duration: 6000,
          });
          return;
        }
        throw signUpError;
      }

      if (authData.user) {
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

  const handleRecoverPassword = () => {
    navigate("/recover-credentials");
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

        <AlertDialog open={showExistingEmailDialog} onOpenChange={setShowExistingEmailDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Account Already Exists</AlertDialogTitle>
              <AlertDialogDescription>
                An account with this email already exists. Would you like to recover your password?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRecoverPassword}>
                Recover Password
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default SignUp;
