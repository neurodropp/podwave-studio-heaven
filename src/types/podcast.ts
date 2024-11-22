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

export type PodcastFormValues = z.infer<typeof podcastSchema>;