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
  const [isRecovering, setIsRecovering] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let email = identifier;

      if (!identifier.includes('@')) {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('email')
          .eq('username', identifier)
          .single();

        if (userError || !userData) {
          toast({
            title: "Error",
            description: "User not found. Please check your username or email.",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        email = userData.email;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes('Invalid login credentials')) {
          toast({
            title: "Error",
            description: "Invalid password. Please try again.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error",
            description: signInError.message,
            variant: "destructive",
          });
        }
        return;
      }

      toast({
        title: "Welcome back!",
        description: "Successfully logged in to Studio Heaven.",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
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
        description: "Please enter a valid email address for password recovery.",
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
    <form onSubmit={handleLogin} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="identifier" className="text-sm font-medium text-zinc-700">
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
        <label htmlFor="password" className="text-sm font-medium text-zinc-700">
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
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Sign in
      </Button>

      <div className="mt-4 text-center">
        <button
          type="button"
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
    </form>
  );
};