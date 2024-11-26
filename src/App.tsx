import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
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
import PublisherDetails from "./pages/PublisherDetails";
import EditPublisher from "./pages/EditPublisher";
import NewPublisher from "./pages/NewPublisher";
import UserAccount from "./pages/UserAccount";
import KnowledgeBase from "./pages/KnowledgeBase";
import Wizard from "./pages/Wizard";
import PublishGuide from "./pages/PublishGuide";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";
import { useToast } from "./components/ui/use-toast";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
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
  const navigate = useNavigate();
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

      const currentPath = window.location.pathname;
      if (!session && !isPublicRoute(currentPath)) {
        navigate('/login');
      }
    });

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setIsAuthenticated(!!session);
      setAuthChecked(true);

      const currentPath = window.location.pathname;
      if (!session && !isPublicRoute(currentPath)) {
        navigate('/login');
      } else if (session && currentPath === '/login') {
        navigate('/dashboard');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate, toast]);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-zinc-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {isAuthenticated && shouldShowSidebar(window.location.pathname) && <LeftNavBar />}
      <div className={`flex-1 flex flex-col min-h-screen ${isAuthenticated && shouldShowSidebar(window.location.pathname) ? 'md:ml-16 ml-16' : ''}`}>
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </div>
    </div>
  );
};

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
    '/recover-credentials',
    '/edit-podcast',
    '/edit-episode',
    '/edit-publisher',
    '/new-publisher'
  ];
  return !noSidebarPaths.some(p => path.startsWith(p));
};

const RSSFeedRedirect = () => {
  const { podcastId } = useParams();
  const { toast } = useToast();
  
  useEffect(() => {
    if (podcastId) {
      const feedUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss-feed?podcastId=${podcastId}`;
      
      // First check if the podcast exists
      const checkPodcast = async () => {
        try {
          const { data, error } = await supabase
            .from('podcasts')
            .select('id')
            .eq('id', podcastId)
            .single();

          if (error || !data) {
            toast({
              title: "Error",
              description: "Podcast not found",
              variant: "destructive",
            });
            return;
          }

          // If podcast exists, redirect to the feed URL
          window.location.href = feedUrl;
        } catch (error) {
          console.error('Error checking podcast:', error);
          toast({
            title: "Error",
            description: "Failed to load RSS feed",
            variant: "destructive",
          });
        }
      };

      checkPodcast();
    }
  }, [podcastId, toast]);

  return null;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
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
              <Route path="/wizard" element={<Wizard />} />
              <Route path="/publish-guide" element={<PublishGuide />} />
              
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
              
              {/* RSS Feed Route */}
              <Route path="/podcast/:podcastId/feed.xml" element={<RSSFeedRedirect />} />
            </Routes>
          </AuthWrapper>
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
