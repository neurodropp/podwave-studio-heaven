
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { LeftNavBar } from "./components/layout/LeftNavBar";
import { RSSFeedRedirect } from "./components/podcast/RSSFeedRedirect";
import { AuthWrapper } from "./components/auth/AuthWrapper";

// Import pages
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
import MetadataViewer from "./pages/MetadataViewer"; // Import the new metadata viewer page

// Import new public pages
import Home from "./pages/public/Home";
import PublicPodcast from "./pages/public/PublicPodcast";
import PublicEpisode from "./pages/public/PublicEpisode";
import PublicPublisher from "./pages/public/PublicPublisher";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/p/podcast/:id" element={<PublicPodcast />} />
            <Route path="/p/episode/:id" element={<PublicEpisode />} />
            <Route path="/p/publisher/:id" element={<PublicPublisher />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/recover-credentials" element={<RecoverCredentials />} />
            <Route path="/about" element={<About />} />
            <Route path="/wizard" element={<Wizard />} />
            <Route path="/publish-guide" element={<PublishGuide />} />
            
            {/* Metadata Viewer - Public Access */}
            <Route path="/metadata-viewer" element={<MetadataViewer />} />

            {/* Protected Routes */}
            <Route element={<AuthWrapper><Outlet /></AuthWrapper>}>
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
            </Route>

            {/* RSS Feed Route */}
            <Route path="/podcast/:podcastId/feed.xml" element={<RSSFeedRedirect />} />
          </Routes>
          
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
