import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const LoginForm = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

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
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: userProfile.email,
        password,
      });

      if (signInError) {
        if (signInError.message === "Invalid login credentials") {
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

      toast({
        title: "Welcome back!",
        description: "Successfully logged in to Studio Heaven.",
        duration: Infinity,
      });
      navigate("/dashboard");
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
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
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