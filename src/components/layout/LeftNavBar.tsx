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
  const [isPinned, setIsPinned] = useState(false);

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

  const handleMenuToggle = () => {
    setIsPinned(!isPinned);
    setIsCollapsed(false);
  };

  const handleMouseEnter = () => {
    if (!isPinned) {
      setIsCollapsed(false);
    }
  };

  const handleMouseLeave = () => {
    if (!isPinned) {
      setIsCollapsed(true);
    }
  };

  const buttonClasses = `w-full flex ${isCollapsed ? 'justify-center px-4' : 'justify-start px-4'} items-center gap-2 py-2`;

  return (
    <div 
      className={`
        ${isCollapsed ? 'w-16' : 'w-64'} 
        bg-zinc-50 border-r border-zinc-200 
        flex flex-col transition-all duration-300 
        h-screen
        ${isPinned ? 'relative' : 'absolute left-0 top-0'} 
        z-50
      `}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="p-4 flex flex-col h-full">
        <Button
          variant="ghost"
          className={`${buttonClasses} ${isPinned ? 'bg-zinc-100' : ''}`}
          onClick={handleMenuToggle}
        >
          <Menu className="h-4 w-4 min-w-4" />
          {!isCollapsed && "Pin Menu"}
        </Button>
        
        <nav className="space-y-2 flex-1">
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
            onClick={() => navigate("/about")}
          >
            <Info className="h-4 w-4 min-w-4" />
            {!isCollapsed && "About"}
          </Button>
          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/knowledge-base")}
          >
            <BookOpen className="h-4 w-4 min-w-4" />
            {!isCollapsed && "Knowledge Base"}
          </Button>
          <Button
            variant="ghost"
            className={buttonClasses}
            onClick={() => navigate("/account")}
          >
            <Radio className="h-4 w-4 min-w-4" />
            {!isCollapsed && "My Account"}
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