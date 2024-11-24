import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { LeftNavBar } from "./components/layout/LeftNavBar";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import RecoverCredentials from "./pages/RecoverCredentials";
import Index from "./pages/Index";
import About from "./pages/About";
import NewPodcast from "./pages/NewPodcast";
import EditPodcast from "./pages/EditPodcast";
import NewEpisode from "./pages/NewEpisode";
import PodcastDetails from "./pages/PodcastDetails";
import EpisodeDetails from "./pages/EpisodeDetails";
import EditEpisode from "./pages/EditEpisode";
import PublisherProfile from "./pages/PublisherProfile";
import PublicPodcast from "./pages/PublicPodcast";
import PublisherDetails from "./pages/PublisherDetails";
import EditPublisher from "./pages/EditPublisher";
import NewPublisher from "./pages/NewPublisher";
import UserAccount from "./pages/UserAccount";
import KnowledgeBase from "./pages/KnowledgeBase";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

interface AuthWrapperProps {
  children: React.ReactNode;
}

const AuthWrapper = ({ children }: AuthWrapperProps) => {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error checking auth status:', error);
          setIsAuthenticated(false);
          return;
        }
        
        setSession(session);
        setIsAuthenticated(!!session);
        
        // Only redirect to login if not on a public route and not authenticated
        const currentPath = window.location.pathname;
        if (!session && !isPublicRoute(currentPath) && currentPath !== '/login') {
          window.location.href = '/login';
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsAuthenticated(!!session);
      setAuthChecked(true);
      
      // Only redirect to login if not on a public route and not authenticated
      const currentPath = window.location.pathname;
      if (!session && !isPublicRoute(currentPath) && currentPath !== '/login') {
        window.location.href = '/login';
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-zinc-900"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen flex">
        {isAuthenticated && shouldShowSidebar(window.location.pathname) && <LeftNavBar />}
        <div className={`flex-1 flex flex-col min-h-screen ${isAuthenticated && shouldShowSidebar(window.location.pathname) ? 'md:ml-16 ml-16' : ''}`}>
          <div className="flex-1">
            {children}
          </div>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
};

const isPublicRoute = (path: string): boolean => {
  const publicPaths = [
    '/public',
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
    '/recover-credentials',
    '/edit-podcast',
    '/edit-episode',
    '/edit-publisher',
    '/new-publisher',
    '/public'
  ];
  return !noSidebarPaths.some(p => path.startsWith(p));
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthWrapper>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/recover-credentials" element={<RecoverCredentials />} />
            <Route path="/about" element={<About />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<Index />} />
            <Route path="/knowledge-base" element={<KnowledgeBase />} />
            <Route path="/new-podcast" element={<NewPodcast />} />
            <Route path="/edit-podcast/:id" element={<EditPodcast />} />
            <Route path="/new-episode" element={<NewEpisode />} />
            <Route path="/podcast/:id" element={<PodcastDetails />} />
            <Route path="/podcast/:id/episode/:episodeId" element={<EpisodeDetails />} />
            <Route path="/edit-episode/:id/:episodeId" element={<EditEpisode />} />
            <Route path="/publisher/new" element={<NewPublisher />} />
            <Route path="/publisher/:id" element={<PublisherDetails />} />
            <Route path="/publisher/:id/edit" element={<EditPublisher />} />
            <Route path="/account" element={<UserAccount />} />
            
            {/* Public Routes */}
            <Route path="/public/publisher/:publisherId" element={<PublisherProfile />} />
            <Route path="/public/podcast/:id" element={<PublicPodcast />} />
          </Routes>
        </AuthWrapper>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;