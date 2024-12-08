import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Info, PlusCircle, Radio, User, Menu, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

export const LeftNavBar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(true);

  const handleLogout = async () => {
    try {
      // First clear any local storage items
      localStorage.clear();
      
      // Then attempt to sign out from Supabase
      const { error } = await supabase.auth.signOut({
        scope: 'local'  // Only clear the current session, not all sessions
      });
      
      if (error && error.message !== "session_not_found") {
        throw error;
      }
      
      // Navigate to login page after successful logout
      navigate("/login", { replace: true });
    } catch (error: any) {
      console.error('Logout error:', error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const buttonClasses = `w-full flex ${isCollapsed ? 'justify-center px-4' : 'justify-start px-4'} items-center gap-2 py-2`;

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-64'} bg-zinc-50 border-r border-zinc-200 flex flex-col animate-fade-in transition-all duration-300 fixed top-0 left-0 h-screen z-50`}>
      <div className="p-4 flex flex-col h-full overflow-y-auto">
        <nav className="space-y-2 flex-1">
          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <Menu className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Menu"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/dashboard")}
          >
            <Home className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Dashboard"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/wizard")}
          >
            <PlusCircle className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Wizard"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/publish-guide")}
          >
            <Radio className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Publish"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/dashboard/account")}
          >
            <User className="h-4 w-4 min-w-4" />
            {!isCollapsed && "My Account"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/dashboard/knowledge-base")}
          >
            <BookOpen className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Learn"}
          </Button>

          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/about")}
          >
            <Info className="h-4 w-4 min-w-4" />
            {!isCollapsed && "About"}
          </Button>
        </nav>

        <Button
          variant="ghost"
          className={`${buttonClasses} text-red-600 hover:text-red-700 hover:bg-red-50`}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 min-w-4" />
          {!isCollapsed && "Log Out"}
        </Button>
      </div>
    </div>
  );
};