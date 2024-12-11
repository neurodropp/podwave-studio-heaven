import { z } from "zod";

// Podcast Schema
export const podcastSchema = z.object({
  id: z.string().optional(),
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
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  // Team fields
  host: z.string().optional(),
  editor: z.string().optional(),
  producer: z.string().optional(),
  sound_designer: z.string().optional(),
  sound_engineer: z.string().optional(),
  scriptwriter: z.string().optional(),
});

// Episode Schema
export const episodeSchema = z.object({
  id: z.string().optional(),
  podcastId: z.string().min(1, "Please select a podcast"),
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  episodeNumber: z.coerce.number().min(1, "Episode number must be at least 1"),
  season: z.coerce.number().min(1, "Season number must be at least 1").optional(),
  type: z.enum(["full", "trailer", "bonus"]),
  explicit: z.enum(["true", "false"]).default("false"),
  keywords: z.string().optional(),
  audioFile: z.any(),
  imageUrl: z.string().optional(),
  duration: z.number().optional(),
  fileSize: z.number().optional(),
  publishDate: z.string().optional(),
  publishTime: z.string().optional(), // Added this field
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  host: z.string().optional(),
  editor: z.string().optional(),
  producer: z.string().optional(),
  guest: z.string().optional(),
  soundDesigner: z.string().optional(),
  soundEngineer: z.string().optional(),
  scriptwriter: z.string().optional(),
});

// Analytics Schema
export const analyticsSchema = z.object({
  id: z.string().optional(),
  podcastId: z.string().optional(),
  episodeId: z.string().optional(),
  listens: z.number().default(0),
  downloads: z.number().default(0),
  listeningTime: z.number().default(0),
  date: z.string(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const contactLinkSchema = z.object({
  id: z.string(),
  type: z.enum(["website", "email", "facebook", "twitter", "instagram", "linkedin", "youtube", "github"]),
  url: z.string().url("Must be a valid URL"),
});

export const publisherSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  website: z.string().url("Must be a valid URL"),
  email: z.string().email("Invalid email address"),
  logo: z.any().optional(),
  profileImage: z.any().optional(),
  contactLinks: z.array(contactLinkSchema).optional(),
});

// Platform type definition
export interface Platform {
  name: string;
  icon: string;
}

export type PodcastFormValues = z.infer<typeof podcastSchema>;
export type EpisodeFormValues = z.infer<typeof episodeSchema>;
export type AnalyticsValues = z.infer<typeof analyticsSchema>;
export type ContactLink = z.infer<typeof contactLinkSchema>;
export type Publisher = z.infer<typeof publisherSchema>;

// Database table types
export type Podcast = z.infer<typeof podcastSchema>;
export type Episode = z.infer<typeof episodeSchema>;
export type Analytics = z.infer<typeof analyticsSchema>;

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

