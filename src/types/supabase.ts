export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          first_name: string
          last_name: string
          username: string | null
          password: string
          created_at: string
          updated_at: string
          last_login_at: string
          email_verified: boolean
          active_status: boolean
          profile_picture_url: string | null
          timezone: string
          preferred_language: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      publishers: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string
          website: string | null
          email: string | null
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['publishers']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['publishers']['Insert']>
      }
      podcasts: {
        Row: {
          id: string
          publisher_id: string
          title: string
          description: string
          author: string
          cover_image_url: string | null
          category: string
          language: string
          explicit: boolean
          copyright: string | null
          website: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['podcasts']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['podcasts']['Insert']>
      }
      episodes: {
        Row: {
          id: string
          podcast_id: string
          title: string
          description: string
          audio_url: string
          duration: number
          episode_number: number
          season_number: number | null
          publish_date: string
          type: 'full' | 'trailer' | 'bonus'
          explicit: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['episodes']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['episodes']['Insert']>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}