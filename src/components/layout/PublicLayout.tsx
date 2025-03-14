
import { Footer } from "./Footer";
import { PodWaveLogo } from "../common/PodWaveLogo";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout = ({ children }: PublicLayoutProps) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <PodWaveLogo className="h-8 w-8" />
              <span className="text-xl font-bold">PodWave</span>
            </Link>
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <Button asChild className="bg-pink-600 hover:bg-pink-700">
                  <Link to="/dashboard">Dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/signup">Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      <Footer />
    </div>
  );
};
