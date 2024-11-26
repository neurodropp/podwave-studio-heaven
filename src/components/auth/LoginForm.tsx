import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const LoginForm = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const deleteAuthUser = async (email: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete user');
      }

      toast({
        title: "Success",
        description: "User authentication record deleted successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user authentication record.",
        variant: "destructive",
      });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, check if the identifier is an email or username
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('email')
        .or(`email.eq."${identifier}",username.eq."${identifier}"`)
        .maybeSingle();

      if (!userProfile) {
        // If no profile is found but the identifier looks like an email,
        // check if we need to clean up an auth record
        if (identifier.includes('@')) {
          await deleteAuthUser(identifier);
        }

        toast({
          title: "Account Not Found",
          description: (
            <div className="space-y-2">
              <p>No account found with this email or username.</p>
              <Button 
                variant="outline"
                className="w-full bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900"
                onClick={() => navigate("/signup")}
              >
                Sign up
              </Button>
            </div>
          ),
          variant: "destructive",
          duration: Infinity,
        });
        setIsLoading(false);
        return;
      }

      // Use the email from the profile to sign in
      const { data, error } = await supabase.auth.signInWithPassword({
        email: userProfile.email,
        password,
      });

      if (error) {
        if (error.message === "Invalid login credentials") {
          toast({
            title: "Login Failed",
            description: (
              <div className="space-y-2">
                <p>Incorrect password.</p>
                <Button 
                  variant="outline"
                  className="w-full bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900"
                  onClick={() => navigate("/recover-credentials")}
                >
                  Recover your credentials?
                </Button>
              </div>
            ),
            variant: "destructive",
            duration: Infinity,
          });
        } else {
          toast({
            title: "Error",
            description: "An unexpected error occurred. Please try again.",
            variant: "destructive",
            duration: Infinity,
          });
        }
        return;
      }

      if (data.user) {
        toast({
          title: "Welcome back!",
          description: "Successfully logged in to Studio Heaven.",
          duration: Infinity,
        });
        navigate("/dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
        duration: Infinity,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="identifier" className="text-sm font-medium text-zinc-700">
          Email or Username
        </label>
        <Input
          id="identifier"
          type="text"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-zinc-700">
          Password
        </label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full"
        />
      </div>

      <Button
        type="submit"
        className="w-full bg-zinc-900 hover:bg-zinc-800 text-white"
        disabled={isLoading}
      >
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Sign in
      </Button>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => navigate("/recover-credentials")}
          className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
        >
          Forgot your credentials?
        </button>
      </div>
    </form>
  );
};