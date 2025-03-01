

-- Add function to safely increment episode view count
CREATE OR REPLACE FUNCTION increment_episode_view_count(p_episode_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE episodes
  SET view_count = COALESCE(view_count, 0) + 1,
      updated_at = NOW()
  WHERE id = p_episode_id;
  
  -- Also update the view count in any parent podcast
  UPDATE podcasts p
  SET view_count = COALESCE(p.view_count, 0) + 1,
      updated_at = NOW()
  FROM episodes e
  WHERE e.id = p_episode_id AND e.podcast_id = p.id;
END;
$$;

-- Add index to improve query performance for analytics
CREATE INDEX IF NOT EXISTS idx_playback_sessions_episode_session
ON playback_sessions(episode_id, session_id);

CREATE INDEX IF NOT EXISTS idx_playback_sessions_active
ON playback_sessions(episode_id, session_id) 
WHERE ended_at IS NULL;

-- Add index for daily analytics queries
CREATE INDEX IF NOT EXISTS idx_daily_episode_analytics_episode_date
ON daily_episode_analytics(episode_id, date);

-- Function to update episode view count from daily analytics
CREATE OR REPLACE FUNCTION update_episode_view_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Update the episode view count when daily analytics are updated
  UPDATE episodes
  SET view_count = (
    SELECT COALESCE(SUM(play_count), 0)
    FROM daily_episode_analytics
    WHERE episode_id = NEW.episode_id
  )
  WHERE id = NEW.episode_id;
  
  RETURN NEW;
END;
$$;

