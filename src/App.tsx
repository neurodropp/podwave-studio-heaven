
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import PodcastDetails from './pages/PodcastDetails';
import EpisodeDetails from './pages/EpisodeDetails';
import CreatePodcast from './pages/NewPodcast';
import CreateEpisode from './pages/NewEpisode';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from './integrations/supabase/client';
import Account from './pages/UserAccount';
import { RSSFeedRedirect } from './components/podcast/RSSFeedRedirect';

function App() {
  return (
    <Router>
      <div className="container" style={{ padding: '50px 0 100px 0' }}>
        <Routes>
          <Route
            path="/account"
            element={<Account />}
          />
          <Route
            path="/"
            element={<Auth supabaseClient={supabase} appearance={{ theme: ThemeSupa }} providers={['github', 'google']} />}
          />
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />
          <Route
            path="/podcast/:id"
            element={<PodcastDetails />}
          />
          <Route
            path="/podcast/:podcastId/episode/:episodeId"
            element={<EpisodeDetails />}
          />
          <Route
            path="/create-podcast"
            element={<CreatePodcast />}
          />
          <Route
            path="/podcast/:podcastId/create-episode"
            element={<CreateEpisode />}
          />
          {/* RSS Feed redirect route */}
          <Route path="/podcast/:podcastId/feed.xml" element={<RSSFeedRedirect />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
