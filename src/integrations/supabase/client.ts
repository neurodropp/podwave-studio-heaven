import { createClient } from '@supabase/supabase-js';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          created_at: string | null;
          updated_at: string | null;
          email: string;
          first_name: string;
          last_name: string;
          username: string | null;
        };
        Insert: {
          id: string;
          created_at?: string | null;
          updated_at?: string | null;
          email: string;
          first_name: string;
          last_name: string;
          username?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string | null;
          updated_at?: string | null;
          email?: string;
          first_name?: string;
          last_name?: string;
          username?: string | null;
        };
      };
      publishers: {
        Row: {
          id: string;
          user_id: string;
          created_at: string | null;
          updated_at: string | null;
          contact_links: any | null; // Typings for jsonb
          name: string;
          description: string;
          website: string | null;
          email: string | null;
          logo_url: string | null;
          profile_image_url: string | null;
          slug: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string | null;
          updated_at?: string | null;
          contact_links?: any | null;
          name: string;
          description: string;
          website?: string | null;
          email?: string | null;
          logo_url?: string | null;
          profile_image_url?: string | null;
          slug?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string | null;
          updated_at?: string | null;
          contact_links?: any | null;
          name?: string;
          description?: string;
          website?: string | null;
          email?: string | null;
          logo_url?: string | null;
          profile_image_url?: string | null;
          slug?: string | null;
        };
      };
      podcasts: {
        Row: {
          id: string;
          publisher_id: string;
          explicit: boolean | null;
          created_at: string | null;
          updated_at: string | null;
          platforms: any | null; // Typings for jsonb
          view_count: number | null;
          trending_score: number | null;
          host: string | null;
          copyright: string | null;
          website: string | null;
          editor: string | null;
          producer: string | null;
          sound_designer: string | null;
          category_2: string | null;
          category_3: string | null;
          short_description: string;
          sound_engineer: string | null;
          scriptwriter: string | null;
          title: string;
          description: string;
          author: string;
          cover_image_url: string | null;
          category: string;
          language: string;
          slug: string | null;
        };
        Insert: {
          id?: string;
          publisher_id: string;
          explicit?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
          platforms?: any | null;
          view_count?: number | null;
          trending_score?: number | null;
          host?: string | null;
          copyright?: string | null;
          website?: string | null;
          editor?: string | null;
          producer?: string | null;
          sound_designer?: string | null;
          category_2?: string | null;
          category_3?: string | null;
          short_description: string;
          sound_engineer?: string | null;
          scriptwriter?: string | null;
          title: string;
          description: string;
          author: string;
          cover_image_url?: string | null;
          category: string;
          language: string;
          slug?: string | null;
        };
        Update: {
          id?: string;
          publisher_id?: string;
          explicit?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
          platforms?: any | null;
          view_count?: number | null;
          trending_score?: number | null;
          host?: string | null;
          copyright?: string | null;
          website?: string | null;
          editor?: string | null;
          producer?: string | null;
          sound_designer?: string | null;
          category_2?: string | null;
          category_3?: string | null;
          short_description?: string;
          sound_engineer?: string | null;
          scriptwriter?: string | null;
          title?: string;
          description?: string;
          author?: string;
          cover_image_url?: string | null;
          category?: string;
          language?: string;
          slug?: string | null;
        };
      };
      episodes: {
        Row: {
          id: string;
          podcast_id: string;
          duration: number;
          episode_number: number;
          season_number: number | null;
          publish_date: string;
          explicit: boolean | null;
          created_at: string | null;
          updated_at: string | null;
          view_count: number | null;
          trending_score: number | null;
          host: string | null;
          editor: string | null;
          producer: string | null;
          guest: string | null;
          sound_designer: string | null;
          sound_engineer: string | null;
          scriptwriter: string | null;
          title: string;
          description: string;
          audio_url: string;
          type: string;
          image_url: string | null;
          author: string | null;
          publisher_name: string | null;
          slug: string | null;
        };
        Insert: {
          id?: string;
          podcast_id: string;
          duration: number;
          episode_number: number;
          season_number?: number | null;
          publish_date: string;
          explicit?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
          view_count?: number | null;
          trending_score?: number | null;
          host?: string | null;
          editor?: string | null;
          producer?: string | null;
          guest?: string | null;
          sound_designer?: string | null;
          sound_engineer?: string | null;
          scriptwriter?: string | null;
          title: string;
          description: string;
          audio_url: string;
          type: string;
          image_url?: string | null;
          author?: string | null;
          publisher_name?: string | null;
          slug?: string | null;
        };
        Update: {
          id?: string;
          podcast_id?: string;
          duration?: number;
          episode_number?: number;
          season_number?: number | null;
          publish_date?: string;
          explicit?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
          view_count?: number | null;
          trending_score?: number | null;
          host?: string | null;
          editor?: string | null;
          producer?: string | null;
          guest?: string | null;
          sound_designer?: string | null;
          sound_engineer?: string | null;
          scriptwriter?: string | null;
          title?: string;
          description?: string;
          audio_url?: string;
          type?: string;
          image_url?: string | null;
          author?: string | null;
          publisher_name?: string | null;
          slug?: string | null;
        };
      };
      episode_analytics: {
        Row: {
          id: string;
          episode_id: string;
          user_id: string | null;
          view_count: number | null;
          listening_time: number | null;
          last_position: number | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          episode_id: string;
          user_id?: string | null;
          view_count?: number | null;
          listening_time?: number | null;
          last_position?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          episode_id?: string;
          user_id?: string | null;
          view_count?: number | null;
          listening_time?: number | null;
          last_position?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

const supabaseUrl = "https://fklulgnyjitkukgnyenp.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZrbHVsZ255aml0a3VrZ255ZW5wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI0NDUzMDUsImV4cCI6MjA0ODAyMTMwNX0.d14L0crig_MosSUplZC5LxkH0L53AEVd3FiDK9AT5cI";

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});
