import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Info, BookOpen, Radio } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export const LeftNavBar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="w-64 bg-zinc-50 min-h-screen p-4 border-r border-zinc-200 flex flex-col animate-fade-in">
      <nav className="space-y-2 flex-1">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => navigate("/dashboard")}
        >
          <Home className="h-4 w-4" />
          Dashboard
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => navigate("/about")}
        >
          <Info className="h-4 w-4" />
          About
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => navigate("/knowledge-base")}
        >
          <BookOpen className="h-4 w-4" />
          Knowledge Base
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => navigate("/account")}
        >
          <Radio className="h-4 w-4" />
          My Account
        </Button>
      </nav>
      <Button
        variant="ghost"
        className="w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4" />
        Log Out
      </Button>
    </div>
  );
};