import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Dashboard } from './components/Dashboard';
import { PodcastDetails } from './components/podcast/PodcastDetails';
import { EpisodeDetails } from './components/episode/EpisodeDetails';
import { CreatePodcast } from './components/podcast/CreatePodcast';
import { CreateEpisode } from './components/episode/CreateEpisode';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from './integrations/supabase/client';
import { Account } from './components/Account';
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
            path="/podcast/:podcastId/episode/:id"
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
          {/* Add this route inside your Routes component */}
          <Route path="/podcast/:podcastId/feed.xml" element={<RSSFeedRedirect />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
