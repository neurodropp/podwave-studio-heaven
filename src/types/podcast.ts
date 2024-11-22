import { z } from "zod";

export const podcastSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(4000),
  author: z.string().min(1, "Author name is required"),
  email: z.string().email("Invalid email address"),
  category: z.string().min(1, "Category is required"),
  language: z.string().min(1, "Language is required"),
  explicit: z.string(),
  copyright: z.string().min(1, "Copyright information is required"),
  website: z.string().url("Must be a valid URL"),
  coverImage: z.any().optional(),
});

export const episodeSchema = z.object({
  podcastId: z.string().min(1, "Please select a podcast"),
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  episodeNumber: z.coerce.number().min(1, "Episode number must be at least 1"),
  season: z.coerce.number().min(1, "Season number must be at least 1"),
  type: z.enum(["full", "trailer", "bonus"]),
  explicit: z.string(),
  keywords: z.string(),
  audioFile: z.any(),
  duration: z.number().optional(),
  fileSize: z.number().optional(),
});

export type PodcastFormValues = z.infer<typeof podcastSchema>;
export type EpisodeFormValues = z.infer<typeof episodeSchema>;