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

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setIsAuthenticated(!!session);
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setIsAuthenticated(!!session);
      } catch (error) {
        console.error('Error initializing auth:', error);
        setIsAuthenticated(false);
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    const handlePathChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePathChange);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('popstate', handlePathChange);
    };
  }, []);

  const shouldShowSidebar = () => {
    const noSidebarPaths = [
      '/login',
      '/signup',
      '/recover-credentials',
      '/edit-podcast',
      '/edit-episode',
      '/edit-publisher',
    ];
    return !noSidebarPaths.some(path => currentPath.includes(path));
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen flex flex-col md:flex-row">
            {shouldShowSidebar() && isAuthenticated && <LeftNavBar />}
            <div className="flex-1 flex flex-col min-h-screen">
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/recover-credentials" element={<RecoverCredentials />} />
                  <Route path="/about" element={<About />} />
                  
                  {/* Protected Routes */}
                  <Route path="/dashboard" element={<ProtectedRoute><Index /></ProtectedRoute>} />
                  <Route path="/knowledge-base" element={<ProtectedRoute><KnowledgeBase /></ProtectedRoute>} />
                  <Route path="/new-podcast" element={<ProtectedRoute><NewPodcast /></ProtectedRoute>} />
                  <Route path="/edit-podcast/:id" element={<ProtectedRoute><EditPodcast /></ProtectedRoute>} />
                  <Route path="/new-episode" element={<ProtectedRoute><NewEpisode /></ProtectedRoute>} />
                  <Route path="/podcast/:id" element={<ProtectedRoute><PodcastDetails /></ProtectedRoute>} />
                  <Route path="/podcast/:id/episode/:episodeId" element={<ProtectedRoute><EpisodeDetails /></ProtectedRoute>} />
                  <Route path="/edit-episode/:id/:episodeId" element={<ProtectedRoute><EditEpisode /></ProtectedRoute>} />
                  <Route path="/publisher/:id" element={<ProtectedRoute><PublisherDetails /></ProtectedRoute>} />
                  <Route path="/publisher/:id/edit" element={<ProtectedRoute><EditPublisher /></ProtectedRoute>} />
                  <Route path="/account" element={<ProtectedRoute><UserAccount /></ProtectedRoute>} />
                  
                  {/* Public Routes */}
                  <Route path="/public/publisher/:publisherId" element={<PublisherProfile />} />
                  <Route path="/public/podcast/:id" element={<PublicPodcast />} />
                </Routes>
              </div>
              <Footer />
            </div>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;