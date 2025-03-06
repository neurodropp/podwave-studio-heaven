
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
import MetadataViewer from "./pages/MetadataViewer";

// Import new public pages
import Home from "./pages/public/Home";
import PublicPodcast from "./pages/public/PublicPodcast";
import PublicEpisode from "./pages/public/PublicEpisode";
import PublicPublisher from "./pages/public/PublicPublisher";
import ValidateFeed from "./pages/public/ValidateFeed";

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
            
            {/* Public Frontend Routes with Slug Structure */}
            <Route path="/:publisherSlug" element={<PublicPublisher />} />
            <Route path="/:publisherSlug/:podcastSlug" element={<PublicPodcast />} />
            <Route path="/:publisherSlug/:podcastSlug/:episodeSlug" element={<PublicEpisode />} />
            
            {/* RSS Feed Routes - Moved to root level */}
            <Route path="/podcast/:podcastId/feed.xml" element={<RSSFeedRedirect />} />
            <Route path="/:publisherSlug/:podcastSlug/feed.xml" element={<RSSFeedRedirect />} />
            
            {/* Legacy Public Routes (for backward compatibility) */}
            <Route path="/p/podcast/:id" element={<PublicPodcast />} />
            <Route path="/p/episode/:id" element={<PublicEpisode />} />
            <Route path="/p/publisher/:id" element={<PublicPublisher />} />
            
            {/* RSS Validator Route */}
            <Route path="/validate-feed" element={<ValidateFeed />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/recover-credentials" element={<RecoverCredentials />} />
            <Route path="/about" element={<About />} />
            <Route path="/wizard" element={<Wizard />} />
            <Route path="/publish-guide" element={<PublishGuide />} />
            
            {/* Metadata Viewer - Public Access */}
            <Route path="/metadata-viewer" element={<MetadataViewer />} />

            {/* Dashboard Routes */}
            <Route element={<AuthWrapper><Outlet /></AuthWrapper>}>
              <Route path="/dashboard" element={<Index />} />
              <Route path="/knowledge-base" element={<KnowledgeBase />} />
              
              {/* New Slug-based Dashboard Structure */}
              <Route path="/dashboard/:publisherSlug" element={<PublisherDetails />} />
              <Route path="/dashboard/:publisherSlug/edit" element={<EditPublisher />} />
              <Route path="/dashboard/:publisherSlug/:podcastSlug" element={<PodcastDetails />} />
              <Route path="/dashboard/:publisherSlug/:podcastSlug/edit" element={<EditPodcast />} />
              <Route path="/dashboard/:publisherSlug/:podcastSlug/new-episode" element={<NewEpisode />} />
              <Route path="/dashboard/:publisherSlug/:podcastSlug/:episodeSlug" element={<EpisodeDetails />} />
              <Route path="/dashboard/:publisherSlug/:podcastSlug/:episodeSlug/edit" element={<EditEpisode />} />
              
              {/* Legacy Dashboard Routes (for backward compatibility) */}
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
          </Routes>
          
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
