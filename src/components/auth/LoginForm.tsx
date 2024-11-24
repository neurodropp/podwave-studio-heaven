import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showArrow, setShowArrow] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, check if the user exists
      const { data: userExists } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (!userExists) {
        toast({
          title: "Account Not Found",
          description: (
            <div className="space-y-2">
              <p>No account found with this email.</p>
              <Button 
                variant="outline"
                className="w-full bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 group relative"
                onClick={() => navigate("/signup")}
                onMouseEnter={() => setShowArrow(true)}
                onMouseLeave={() => setShowArrow(false)}
              >
                <span>Sign up</span>
                {showArrow && (
                  <ArrowRight className="w-4 h-4 ml-2 inline-block transition-transform duration-200 ease-in-out" />
                )}
              </Button>
            </div>
          ),
          variant: "destructive",
          duration: Infinity,
        });
        setIsLoading(false);
        return;
      }

      // If user exists, try to sign in
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message === "Invalid login credentials") {
          toast({
            title: "Login Failed",
            description: (
              <div className="space-y-2">
                <p>Incorrect email or password.</p>
                <Button 
                  variant="outline"
                  className="w-full bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50"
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
        <label htmlFor="email" className="text-sm font-medium text-zinc-700">
          Email
        </label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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