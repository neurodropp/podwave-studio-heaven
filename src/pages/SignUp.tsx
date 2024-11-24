import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SignUpForm } from "@/components/auth/SignUpForm";

const SignUp = () => {
  const [isLoading, setIsLoading] = useState(false);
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
      const { data, error } = await supabase.auth.signUp({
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

      if (error) {
        // Parse the error response if it's a JSON string
        let errorMessage = error.message;
        try {
          if (error.message.includes("User already registered") || 
              (typeof error.message === 'string' && error.message.includes("user_already_exists"))) {
            toast({
              title: "Account Already Exists",
              description: "An account with this email already exists. Please try logging in instead.",
              variant: "destructive",
            });
            return;
          }
        } catch (parseError) {
          console.error("Error parsing error message:", parseError);
        }
        
        throw new Error(errorMessage);
      }

      if (data.user) {
        toast({
          title: "Success",
          description: "Account created successfully! Please check your email to verify your account.",
        });
        navigate("/login");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4 pb-24">
      <div className="w-full max-w-md space-y-8 animate-fade-up mb-24">
        <div className="flex items-center">
          <Button
            variant="ghost"
            className="gap-2"
            onClick={() => navigate("/login")}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Button>
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Join PodWave Studio Heaven
          </p>
        </div>

        <SignUpForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default SignUp;