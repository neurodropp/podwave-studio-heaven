import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Login = () => {
  const [identifier, setIdentifier] = useState(""); // Can be email or username
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First try to find user by username if identifier is not an email
      if (!identifier.includes('@')) {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('email')
          .eq('username', identifier)
          .single();

        if (userError || !userData) {
          toast({
            title: "Error",
            description: "Invalid username or password",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        // Use the email from the users table for authentication
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: userData.email,
          password: password,
        });

        if (signInError) {
          toast({
            title: "Error",
            description: "Invalid username or password",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
      } else {
        // Direct email login
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: identifier,
          password: password,
        });

        if (signInError) {
          toast({
            title: "Error",
            description: "Invalid email or password",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
      }

      // If we get here, login was successful
      toast({
        title: "Welcome back!",
        description: "Successfully logged in to Studio Heaven.",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !identifier.includes('@')) {
      toast({
        title: "Error",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsRecovering(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(identifier);
      if (error) throw error;
      
      toast({
        title: "Password Recovery Email Sent",
        description: "Please check your email for further instructions.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send recovery email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md space-y-8 animate-fade-up">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            PodWave
          </h1>
          <h2 className="mt-1 text-3xl font-bold bg-gradient-to-b from-blue-500 to-violet-500 bg-clip-text text-transparent">
            Studio Heaven
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Sign in to manage your podcasts
          </p>
        </div>

        <Card className="p-6 glass-card">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="identifier"
                className="text-sm font-medium text-zinc-700"
              >
                Email or Username
              </label>
              <Input
                id="identifier"
                type="text"
                placeholder="you@example.com or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-zinc-700"
              >
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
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
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Sign in
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={handlePasswordRecovery}
              className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
              disabled={isRecovering}
            >
              {isRecovering ? (
                <Loader2 className="inline mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Forgot your password?
            </button>
          </div>
        </Card>

        <p className="text-center text-sm text-zinc-600">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/signup")}
            className="font-medium text-zinc-900 hover:text-zinc-700 transition-colors"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;