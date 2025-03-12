
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Session } from "@supabase/supabase-js";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Footer } from "../layout/Footer";
import { LeftNavBar } from "../layout/LeftNavBar";
import { PageContentWrapper } from "../layout/PageContentWrapper";

interface AuthWrapperProps {
  children: React.ReactNode;
}

const isPublicRoute = (path: string): boolean => {
  const publicPaths = [
    '/login',
    '/signup',
    '/recover-credentials',
    '/about'
  ];
  return publicPaths.some(p => path.startsWith(p));
};

const shouldShowSidebar = (path: string): boolean => {
  const noSidebarPaths = [
    '/login',
    '/signup',
    '/recover-credentials'
  ];
  return !noSidebarPaths.some(p => path.startsWith(p));
};

export const AuthWrapper = ({ children }: AuthWrapperProps) => {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Error checking session:', error);
        toast({
          title: "Authentication Error",
          description: "There was a problem checking your login status.",
          variant: "destructive",
        });
      }
      setSession(session);
      setIsAuthenticated(!!session);
      setAuthChecked(true);

      const currentPath = location.pathname;
      if (!session && !isPublicRoute(currentPath)) {
        navigate('/login');
      }
    });

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setIsAuthenticated(!!session);
      setAuthChecked(true);

      const currentPath = location.pathname;
      if (!session && !isPublicRoute(currentPath)) {
        navigate('/login');
      } else if (session && currentPath === '/login') {
        navigate('/dashboard');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate, toast, location.pathname]);

  if (!authChecked) {
    return (
      <div id="AuthLoadingScreen" className="min-h-screen flex items-center justify-center">
        <div id="LoadingSpinner" className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-zinc-900"></div>
      </div>
    );
  }

  const showSidebar = isAuthenticated && shouldShowSidebar(location.pathname);

  return (
    <div id="AuthWrapperRoot" className="min-h-screen flex w-full">
      {showSidebar && <LeftNavBar />}
      <PageContentWrapper showSidebar={showSidebar}>
        <div id="AuthWrapperContent">{children}</div>
        <Footer />
      </PageContentWrapper>
    </div>
  );
};
