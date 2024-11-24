import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Info, BookOpen, Radio, Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

export const LeftNavBar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(true);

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
    <div className={`${isCollapsed ? 'w-16' : 'w-64'} bg-zinc-50 min-h-screen p-4 border-r border-zinc-200 flex flex-col animate-fade-in transition-all duration-300`}>
      <Button
        variant="ghost"
        size="icon"
        className="mb-4 self-start"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <Menu className="h-4 w-4" />
      </Button>
      
      <nav className="space-y-2 flex-1">
        <Button
          variant="ghost"
          className={`w-full justify-start gap-2 ${isCollapsed ? 'px-2' : ''}`}
          onClick={() => navigate("/dashboard")}
        >
          <Home className="h-4 w-4" />
          {!isCollapsed && "Dashboard"}
        </Button>
        <Button
          variant="ghost"
          className={`w-full justify-start gap-2 ${isCollapsed ? 'px-2' : ''}`}
          onClick={() => navigate("/about")}
        >
          <Info className="h-4 w-4" />
          {!isCollapsed && "About"}
        </Button>
        <Button
          variant="ghost"
          className={`w-full justify-start gap-2 ${isCollapsed ? 'px-2' : ''}`}
          onClick={() => navigate("/knowledge-base")}
        >
          <BookOpen className="h-4 w-4" />
          {!isCollapsed && "Knowledge Base"}
        </Button>
        <Button
          variant="ghost"
          className={`w-full justify-start gap-2 ${isCollapsed ? 'px-2' : ''}`}
          onClick={() => navigate("/account")}
        >
          <Radio className="h-4 w-4" />
          {!isCollapsed && "My Account"}
        </Button>
      </nav>
      <Button
        variant="ghost"
        className={`w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 ${isCollapsed ? 'px-2' : ''}`}
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4" />
        {!isCollapsed && "Log Out"}
      </Button>
    </div>
  );
};