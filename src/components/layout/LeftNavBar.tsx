
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Info, PlusCircle, Radio, User, Menu, BookOpen, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const LeftNavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(true);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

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

  const navItems = [
    { icon: <Home className="h-4 w-4 min-w-4" />, label: "Dashboard", path: "/dashboard", id: "nav-dashboard" },
    { icon: <PlusCircle className="h-4 w-4 min-w-4" />, label: "Wizard", path: "/wizard", id: "nav-wizard" },
    { icon: <Radio className="h-4 w-4 min-w-4" />, label: "Publish", path: "/publish-guide", id: "nav-publish" },
    { icon: <User className="h-4 w-4 min-w-4" />, label: "My Account", path: "/account", id: "nav-account" },
    { icon: <BookOpen className="h-4 w-4 min-w-4" />, label: "Learn", path: "/knowledge-base", id: "nav-learn" },
    { icon: <Info className="h-4 w-4 min-w-4" />, label: "About", path: "/about", id: "nav-about" },
  ];

  return (
    <div 
      className={`${isCollapsed ? 'w-16' : 'w-64'} bg-background border-r border-border flex flex-col animate-fade-in transition-all duration-300 fixed top-0 left-0 h-screen z-50`}
      id="left-nav-container"
    >
      <div className="p-4 flex flex-col h-full overflow-y-auto" id="left-nav-content">
        <Button
          variant="ghost"
          className={cn(
            "mb-6 w-full flex",
            isCollapsed ? "justify-center" : "justify-start",
            "items-center gap-2 py-2"
          )}
          onClick={() => setIsCollapsed(!isCollapsed)}
          id="toggle-nav-btn"
        >
          <Menu className="h-4 w-4" />
          {!isCollapsed && "Menu"}
        </Button>

        <nav className="space-y-1 flex-1" id="nav-items-container">
          {navItems.map((item) => (
            <Button
              key={item.path}
              variant="ghost"
              className={cn(
                "w-full flex",
                isCollapsed ? "justify-center px-2" : "justify-start px-4",
                "items-center gap-2 py-2",
                isActive(item.path) && "bg-muted font-medium"
              )}
              onClick={() => navigate(item.path)}
              id={item.id}
            >
              {item.icon}
              {!isCollapsed && item.label}
            </Button>
          ))}
        </nav>

        <Button
          variant="ghost"
          className={cn(
            "mt-auto w-full flex",
            isCollapsed ? "justify-center px-2" : "justify-start px-4",
            "items-center gap-2 py-2 text-destructive hover:text-destructive"
          )}
          onClick={handleLogout}
          id="nav-logout-btn"
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && "Log Out"}
        </Button>
      </div>
    </div>
  );
};
