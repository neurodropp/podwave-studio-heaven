import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // TODO: Implement actual authentication
    setTimeout(() => {
      setIsLoading(false);
      navigate("/dashboard");
      toast({
        title: "Welcome back!",
        description: "Successfully logged in to Studio Heaven.",
      });
    }, 1500);
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    setIsRecovering(true);
    // TODO: Implement actual password recovery
    setTimeout(() => {
      setIsRecovering(false);
      toast({
        title: "Password Recovery Email Sent",
        description: "Please check your email for further instructions.",
      });
    }, 1500);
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
                htmlFor="email"
                className="text-sm font-medium text-zinc-700"
              >
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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