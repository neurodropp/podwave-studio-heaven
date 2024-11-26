import { Card } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/LoginForm";
import { useNavigate } from "react-router-dom";
import { PodWaveLogo } from "@/components/common/PodWaveLogo";

const Login = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md space-y-8 animate-fade-up">
        <div className="text-center">
          <PodWaveLogo className="w-24 h-24 mx-auto" />
          <h2 className="mt-1 text-3xl font-bold bg-gradient-to-b from-pink-500 to-blue-500 bg-clip-text text-transparent">
            Studio Heaven
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Sign in to manage your podcasts
          </p>
        </div>

        <Card className="p-6 glass-card">
          <LoginForm />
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