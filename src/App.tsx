import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import Login from "./pages/Login";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/knowledge-base" element={<KnowledgeBase />} />
              <Route path="/new-podcast" element={<NewPodcast />} />
              <Route path="/edit-podcast/:id" element={<EditPodcast />} />
              <Route path="/new-episode" element={<NewEpisode />} />
              <Route path="/podcast/:id" element={<PodcastDetails />} />
              <Route path="/podcast/:id/episode/:episodeId" element={<EpisodeDetails />} />
              <Route path="/edit-episode/:id/:episodeId" element={<EditEpisode />} />
              <Route path="/publisher/:id" element={<PublisherDetails />} />
              <Route path="/publisher/:id/edit" element={<EditPublisher />} />
              <Route path="/account" element={<UserAccount />} />
              
              {/* Public Routes */}
              <Route path="/public/publisher/:publisherId" element={<PublisherProfile />} />
              <Route path="/public/podcast/:id" element={<PublicPodcast />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;