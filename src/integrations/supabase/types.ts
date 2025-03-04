export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      analytics_anomalies: {
        Row: {
          actual_value: number
          anomaly_date: string
          created_at: string | null
          deviation_percentage: number
          episode_id: string
          expected_value: number
          id: string
          is_positive: boolean
          metric_name: string
          podcast_id: string
          severity: string
          updated_at: string | null
        }
        Insert: {
          actual_value: number
          anomaly_date: string
          created_at?: string | null
          deviation_percentage: number
          episode_id: string
          expected_value: number
          id?: string
          is_positive?: boolean
          metric_name: string
          podcast_id: string
          severity: string
          updated_at?: string | null
        }
        Update: {
          actual_value?: number
          anomaly_date?: string
          created_at?: string | null
          deviation_percentage?: number
          episode_id?: string
          expected_value?: number
          id?: string
          is_positive?: boolean
          metric_name?: string
          podcast_id?: string
          severity?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_anomalies_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_anomalies_podcast_id_fkey"
            columns: ["podcast_id"]
            isOneToOne: false
            referencedRelation: "podcasts"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_episode_analytics: {
        Row: {
          average_completion: number | null
          created_at: string | null
          date: string
          episode_id: string
          id: string
          play_count: number | null
          retention_segments: Json | null
          total_listening_time: number | null
          unique_listeners: number | null
          updated_at: string | null
        }
        Insert: {
          average_completion?: number | null
          created_at?: string | null
          date: string
          episode_id: string
          id?: string
          play_count?: number | null
          retention_segments?: Json | null
          total_listening_time?: number | null
          unique_listeners?: number | null
          updated_at?: string | null
        }
        Update: {
          average_completion?: number | null
          created_at?: string | null
          date?: string
          episode_id?: string
          id?: string
          play_count?: number | null
          retention_segments?: Json | null
          total_listening_time?: number | null
          unique_listeners?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_episode_analytics_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_scores: {
        Row: {
          completion_weight: number | null
          created_at: string | null
          date: string
          engagement_score: number
          episode_id: string
          id: string
          interaction_weight: number | null
          retention_weight: number | null
          updated_at: string | null
        }
        Insert: {
          completion_weight?: number | null
          created_at?: string | null
          date: string
          engagement_score: number
          episode_id: string
          id?: string
          interaction_weight?: number | null
          retention_weight?: number | null
          updated_at?: string | null
        }
        Update: {
          completion_weight?: number | null
          created_at?: string | null
          date?: string
          engagement_score?: number
          episode_id?: string
          id?: string
          interaction_weight?: number | null
          retention_weight?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "engagement_scores_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_predictions: {
        Row: {
          actual_plays: number | null
          confidence_score: number
          created_at: string | null
          episode_id: string
          features: Json | null
          id: string
          predicted_completion: number
          predicted_plays: number
          prediction_date: string
          updated_at: string | null
        }
        Insert: {
          actual_plays?: number | null
          confidence_score: number
          created_at?: string | null
          episode_id: string
          features?: Json | null
          id?: string
          predicted_completion: number
          predicted_plays: number
          prediction_date: string
          updated_at?: string | null
        }
        Update: {
          actual_plays?: number | null
          confidence_score?: number
          created_at?: string | null
          episode_id?: string
          features?: Json | null
          id?: string
          predicted_completion?: number
          predicted_plays?: number
          prediction_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "episode_predictions_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_retention: {
        Row: {
          created_at: string | null
          episode_id: string
          id: string
          listener_count: number | null
          retention_rate: number | null
          segment_end: number
          segment_start: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          episode_id: string
          id?: string
          listener_count?: number | null
          retention_rate?: number | null
          segment_end: number
          segment_start: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          episode_id?: string
          id?: string
          listener_count?: number | null
          retention_rate?: number | null
          segment_end?: number
          segment_start?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "episode_retention_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episodes: {
        Row: {
          audio_url: string
          author: string | null
          created_at: string | null
          description: string
          duration: number
          editor: string | null
          episode_number: number
          explicit: boolean | null
          guest: string | null
          host: string | null
          id: string
          image_url: string | null
          podcast_id: string
          producer: string | null
          publish_date: string
          publisher_name: string | null
          scriptwriter: string | null
          season_number: number | null
          slug: string | null
          sound_designer: string | null
          sound_engineer: string | null
          title: string
          trending_score: number | null
          type: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          audio_url: string
          author?: string | null
          created_at?: string | null
          description: string
          duration: number
          editor?: string | null
          episode_number: number
          explicit?: boolean | null
          guest?: string | null
          host?: string | null
          id?: string
          image_url?: string | null
          podcast_id: string
          producer?: string | null
          publish_date: string
          publisher_name?: string | null
          scriptwriter?: string | null
          season_number?: number | null
          slug?: string | null
          sound_designer?: string | null
          sound_engineer?: string | null
          title: string
          trending_score?: number | null
          type: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          audio_url?: string
          author?: string | null
          created_at?: string | null
          description?: string
          duration?: number
          editor?: string | null
          episode_number?: number
          explicit?: boolean | null
          guest?: string | null
          host?: string | null
          id?: string
          image_url?: string | null
          podcast_id?: string
          producer?: string | null
          publish_date?: string
          publisher_name?: string | null
          scriptwriter?: string | null
          season_number?: number | null
          slug?: string | null
          sound_designer?: string | null
          sound_engineer?: string | null
          title?: string
          trending_score?: number | null
          type?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "episodes_podcast_id_fkey"
            columns: ["podcast_id"]
            isOneToOne: false
            referencedRelation: "podcasts"
            referencedColumns: ["id"]
          },
        ]
      }
      playback_sessions: {
        Row: {
          completion_percentage: number | null
          created_at: string | null
          duration: number | null
          ended_at: string | null
          episode_id: string
          id: string
          last_position: number | null
          progress_points: Json | null
          session_id: string
          started_at: string | null
          user_id: string | null
        }
        Insert: {
          completion_percentage?: number | null
          created_at?: string | null
          duration?: number | null
          ended_at?: string | null
          episode_id: string
          id?: string
          last_position?: number | null
          progress_points?: Json | null
          session_id: string
          started_at?: string | null
          user_id?: string | null
        }
        Update: {
          completion_percentage?: number | null
          created_at?: string | null
          duration?: number | null
          ended_at?: string | null
          episode_id?: string
          id?: string
          last_position?: number | null
          progress_points?: Json | null
          session_id?: string
          started_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "playback_sessions_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      podcasts: {
        Row: {
          author: string
          category: string
          category_2: string | null
          category_3: string | null
          copyright: string | null
          cover_image_url: string | null
          created_at: string | null
          description: string
          editor: string | null
          explicit: boolean | null
          host: string | null
          id: string
          language: string
          platforms: Json | null
          producer: string | null
          publisher_id: string
          scriptwriter: string | null
          short_description: string
          slug: string | null
          sound_designer: string | null
          sound_engineer: string | null
          title: string
          trending_score: number | null
          updated_at: string | null
          view_count: number | null
          website: string | null
        }
        Insert: {
          author: string
          category: string
          category_2?: string | null
          category_3?: string | null
          copyright?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          description: string
          editor?: string | null
          explicit?: boolean | null
          host?: string | null
          id?: string
          language: string
          platforms?: Json | null
          producer?: string | null
          publisher_id: string
          scriptwriter?: string | null
          short_description: string
          slug?: string | null
          sound_designer?: string | null
          sound_engineer?: string | null
          title: string
          trending_score?: number | null
          updated_at?: string | null
          view_count?: number | null
          website?: string | null
        }
        Update: {
          author?: string
          category?: string
          category_2?: string | null
          category_3?: string | null
          copyright?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          description?: string
          editor?: string | null
          explicit?: boolean | null
          host?: string | null
          id?: string
          language?: string
          platforms?: Json | null
          producer?: string | null
          publisher_id?: string
          scriptwriter?: string | null
          short_description?: string
          slug?: string | null
          sound_designer?: string | null
          sound_engineer?: string | null
          title?: string
          trending_score?: number | null
          updated_at?: string | null
          view_count?: number | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "podcasts_publisher_id_fkey"
            columns: ["publisher_id"]
            isOneToOne: false
            referencedRelation: "publishers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          updated_at: string | null
          username: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      publishers: {
        Row: {
          contact_links: Json | null
          created_at: string | null
          description: string
          email: string | null
          id: string
          logo_url: string | null
          name: string
          profile_image_url: string | null
          slug: string | null
          updated_at: string | null
          user_id: string
          website: string | null
        }
        Insert: {
          contact_links?: Json | null
          created_at?: string | null
          description: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name: string
          profile_image_url?: string | null
          slug?: string | null
          updated_at?: string | null
          user_id: string
          website?: string | null
        }
        Update: {
          contact_links?: Json | null
          created_at?: string | null
          description?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          profile_image_url?: string | null
          slug?: string | null
          updated_at?: string | null
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "publishers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_unique_slug: {
        Args: {
          input_text: string
          table_name: string
          column_name: string
          id_column: string
          id_value: string
        }
        Returns: string
      }
      is_admin_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      migrate_legacy_analytics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
