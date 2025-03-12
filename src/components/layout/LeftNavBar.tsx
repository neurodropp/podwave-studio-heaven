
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
    { icon: <Home className="h-4 w-4 min-w-4" />, label: "Dashboard", path: "/dashboard" },
    { icon: <PlusCircle className="h-4 w-4 min-w-4" />, label: "Wizard", path: "/wizard" },
    { icon: <Radio className="h-4 w-4 min-w-4" />, label: "Publish", path: "/publish-guide" },
    { icon: <User className="h-4 w-4 min-w-4" />, label: "My Account", path: "/account" },
    { icon: <BookOpen className="h-4 w-4 min-w-4" />, label: "Learn", path: "/knowledge-base" },
    { icon: <Info className="h-4 w-4 min-w-4" />, label: "About", path: "/about" },
  ];

  return (
    <div 
      className={`${isCollapsed ? 'w-16' : 'w-64'} bg-white border-r border-gray-300 flex flex-col transition-all duration-300 fixed top-0 left-0 h-screen z-50 shadow-sm`}
    >
      <div className="p-4 flex flex-col h-full overflow-y-auto">
        <Button
          variant="ghost"
          className={cn(
            "mb-6 w-full flex",
            isCollapsed ? "justify-center" : "justify-start",
            "items-center gap-2 py-2 text-gray-800"
          )}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <Menu className="h-5 w-5 text-gray-800 min-w-5" />
          {!isCollapsed && "Menu"}
        </Button>

        <nav className="space-y-1 flex-1">
          {navItems.map((item) => (
            <Button
              key={item.path}
              variant="ghost"
              className={cn(
                "w-full flex",
                isCollapsed ? "justify-center px-2" : "justify-start px-4",
                "items-center gap-2 py-2 text-gray-800",
                isActive(item.path) && "bg-gray-100 font-medium"
              )}
              onClick={() => navigate(item.path)}
            >
              {item.icon}
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Button>
          ))}
        </nav>

        <Button
          variant="ghost"
          className={cn(
            "mt-auto w-full flex",
            isCollapsed ? "justify-center px-2" : "justify-start px-4",
            "items-center gap-2 py-2 text-red-600 hover:text-red-700"
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 min-w-4" />
          {!isCollapsed && "Log Out"}
        </Button>
      </div>
    </div>
  );
};
