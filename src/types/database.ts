// Core database types for the application

export interface DbUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  username?: string;
  password: string; // Hashed
  created_at: string;
  updated_at: string;
  last_login_at: string;
  email_verified: boolean;
  active_status: boolean;
  profile_picture_url?: string;
  timezone: string;
  preferred_language: string;
}

export interface DbPublisher {
  id: string;
  user_id: string; // Foreign key to DbUser
  name: string;
  description: string;
  website?: string;
  email?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DbPodcast {
  id: string;
  publisher_id: string; // Foreign key to DbPublisher
  title: string;
  description: string;
  author: string;
  cover_image_url?: string;
  category: string;
  language: string;
  explicit: boolean;
  copyright?: string;
  website?: string;
  created_at: string;
  updated_at: string;
}

export interface DbEpisode {
  id: string;
  podcast_id: string; // Foreign key to DbPodcast
  title: string;
  description: string;
  audio_url: string;
  duration: number; // in seconds
  episode_number: number;
  season_number?: number;
  publish_date: string;
  type: 'full' | 'trailer' | 'bonus';
  explicit: boolean;
  created_at: string;
  updated_at: string;
}

// Database schema for table relationships
export interface DatabaseSchema {
  users: DbUser[];
  publishers: DbPublisher[];
  podcasts: DbPodcast[];
  episodes: DbEpisode[];
}

// Helper type to get all foreign key relationships
export type ForeignKeyRelationships = {
  'publishers.user_id': 'users.id';
  'podcasts.publisher_id': 'publishers.id';
  'episodes.podcast_id': 'podcasts.id';
}