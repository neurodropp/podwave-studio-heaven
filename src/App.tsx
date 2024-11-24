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
import UserAccount from "./pages/UserAccount";
import KnowledgeBase from "./pages/KnowledgeBase";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setIsAuthenticated(false);
          window.location.href = '/login';
          return;
        }
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsAuthenticated(false);
        window.location.href = '/login';
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setIsAuthenticated(false);
        window.location.href = '/login';
        return;
      }
      setIsAuthenticated(true);
      setAuthChecked(true);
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
      <div className="min-h-screen flex flex-col md:flex-row">
        {isAuthenticated && shouldShowSidebar(window.location.pathname) && <LeftNavBar />}
        <div className="flex-1 flex flex-col min-h-screen">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
              <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <SignUp />} />
              <Route path="/recover-credentials" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RecoverCredentials />} />
              <Route path="/about" element={<About />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={!isAuthenticated ? <Navigate to="/login" replace /> : <Index />} />
              <Route path="/knowledge-base" element={!isAuthenticated ? <Navigate to="/login" replace /> : <KnowledgeBase />} />
              <Route path="/new-podcast" element={!isAuthenticated ? <Navigate to="/login" replace /> : <NewPodcast />} />
              <Route path="/edit-podcast/:id" element={!isAuthenticated ? <Navigate to="/login" replace /> : <EditPodcast />} />
              <Route path="/new-episode" element={!isAuthenticated ? <Navigate to="/login" replace /> : <NewEpisode />} />
              <Route path="/podcast/:id" element={!isAuthenticated ? <Navigate to="/login" replace /> : <PodcastDetails />} />
              <Route path="/podcast/:id/episode/:episodeId" element={!isAuthenticated ? <Navigate to="/login" replace /> : <EpisodeDetails />} />
              <Route path="/edit-episode/:id/:episodeId" element={!isAuthenticated ? <Navigate to="/login" replace /> : <EditEpisode />} />
              <Route path="/publisher/:id" element={!isAuthenticated ? <Navigate to="/login" replace /> : <PublisherDetails />} />
              <Route path="/publisher/:id/edit" element={!isAuthenticated ? <Navigate to="/login" replace /> : <EditPublisher />} />
              <Route path="/account" element={!isAuthenticated ? <Navigate to="/login" replace /> : <UserAccount />} />
              
              {/* Public Routes */}
              <Route path="/public/publisher/:publisherId" element={<PublisherProfile />} />
              <Route path="/public/podcast/:id" element={<PublicPodcast />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
};

const shouldShowSidebar = (path: string) => {
  const noSidebarPaths = [
    '/login',
    '/signup',
    '/recover-credentials',
    '/edit-podcast',
    '/edit-episode',
    '/edit-publisher',
  ];
  return !noSidebarPaths.some(p => path.includes(p));
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthWrapper>
          {/* This is intentionally empty as the routes are rendered inside AuthWrapper */}
        </AuthWrapper>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;