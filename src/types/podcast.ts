
import { z } from "zod";

// Core schemas
const baseSchema = {
  id: z.string().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
};

// Team member schemas
const teamSchema = {
  host: z.string().optional().nullable(),
  editor: z.string().optional().nullable(),
  producer: z.string().optional().nullable(),
  scriptwriter: z.string().optional().nullable(),
  sound_designer: z.string().optional().nullable(),
  sound_engineer: z.string().optional().nullable(),
};

// Podcast Schema
export const podcastSchema = z.object({
  ...baseSchema,
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  shortDescription: z.string().min(10, "Short description must be at least 10 characters").max(150),
  author: z.string().min(1, "Author name is required"),
  category: z.string().min(1, "Primary category is required"),
  category_2: z.string().optional(),
  category_3: z.string().optional(),
  language: z.string().min(1, "Language is required"),
  explicit: z.string(),
  copyright: z.string().min(1, "Copyright information is required"),
  website: z.string().url("Must be a valid URL").optional(),
  coverImageUrl: z.any().optional(),
  publisherId: z.string().min(1, "Publisher is required"),
  ...teamSchema,
});

// Episode Schema
export const episodeSchema = z.object({
  ...baseSchema,
  podcastId: z.string().min(1, "Please select a podcast"),
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  episodeNumber: z.coerce.number().min(1, "Episode number must be at least 1"),
  season: z.coerce.number().min(1, "Season number must be at least 1").optional(),
  type: z.enum(["full", "trailer", "bonus"]),
  explicit: z.enum(["true", "false"]).default("false"),
  keywords: z.string().optional(),
  audioFile: z.any(),
  audioUrl: z.string().optional(), // Add the audioUrl field here
  imageUrl: z.string().optional(),
  duration: z.number().optional(),
  fileSize: z.number().optional(),
  publishDate: z.string(),
  publish_date: z.string(),
  listens: z.number().default(0),
  downloads: z.number().default(0),
  listeningTime: z.number().default(0),
  // Make team credits properly optional
  host: z.string().optional().nullable(),
  editor: z.string().optional().nullable(),
  producer: z.string().optional().nullable(),
  guest: z.string().optional().nullable(),
  sound_designer: z.string().optional().nullable(),
  sound_engineer: z.string().optional().nullable(),
  scriptwriter: z.string().optional().nullable(),
});

// Analytics Schema
export const analyticsSchema = z.object({
  ...baseSchema,
  podcastId: z.string().optional(),
  episodeId: z.string().optional(),
  listens: z.number().default(0),
  downloads: z.number().default(0),
  listeningTime: z.number().default(0),
  date: z.string(),
});

export const contactLinkSchema = z.object({
  id: z.string(),
  type: z.enum(["website", "email", "facebook", "twitter", "instagram", "linkedin", "youtube", "github"]),
  url: z.string().url("Must be a valid URL"),
});

export const publisherSchema = z.object({
  ...baseSchema,
  name: z.string().min(1, "Name is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  website: z.string().url("Must be a valid URL"),
  email: z.string().email("Invalid email address"),
  logo: z.any().optional(),
  profileImage: z.any().optional(),
  contactLinks: z.array(contactLinkSchema).optional(),
});

// Type definitions
export type PodcastFormValues = z.infer<typeof podcastSchema>;
export type EpisodeFormValues = z.infer<typeof episodeSchema>;
export type AnalyticsValues = z.infer<typeof analyticsSchema>;
export type ContactLink = z.infer<typeof contactLinkSchema>;
export type Publisher = z.infer<typeof publisherSchema>;
export type Episode = z.infer<typeof episodeSchema> & { publish_date: string };
export type Podcast = z.infer<typeof podcastSchema>;
export type Analytics = z.infer<typeof analyticsSchema>;

// Platform interface
export interface Platform {
  name: string;
  icon: string;
}

// Database relationships
export interface PodcastWithEpisodes extends Podcast {
  episodes?: Episode[];
}

export interface EpisodeWithAnalytics extends Episode {
  analytics?: Analytics[];
}

export interface PodcastWithEpisodesAndAnalytics extends Podcast {
  episodes?: EpisodeWithAnalytics[];
  analytics?: Analytics[];
}
