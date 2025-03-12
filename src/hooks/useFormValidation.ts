
import * as z from "zod";

export const useFormValidation = () => {
  // Common validation schemas
  const titleSchema = z.string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters");
    
  const descriptionSchema = z.string()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description must be less than 4000 characters");
  
  const shortDescriptionSchema = z.string()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be less than 500 characters");
  
  const slugSchema = z.string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain only lowercase letters, numbers, and hyphens")
    .max(100, "Slug must be less than 100 characters")
    .optional()
    .nullable();
  
  const urlSchema = z.string()
    .url("Must be a valid URL")
    .or(z.literal(""))
    .optional()
    .nullable();
  
  const emailSchema = z.string()
    .email("Must be a valid email address")
    .or(z.literal(""))
    .optional()
    .nullable();
  
  const imageUrlSchema = z.string()
    .url("Must be a valid URL")
    .optional()
    .nullable();
  
  // Specific schemas for different entity types
  const createPublisherSchema = z.object({
    name: titleSchema,
    description: descriptionSchema,
    website: urlSchema,
    email: emailSchema,
    profileImage: imageUrlSchema,
    contactLinks: z.array(z.any()).optional().default([]),
  });
  
  const createPodcastSchema = z.object({
    title: titleSchema,
    description: descriptionSchema,
    short_description: shortDescriptionSchema,
    author: z.string().min(2, "Author name must be at least 2 characters"),
    coverImageUrl: imageUrlSchema,
    category: z.string().min(1, "Category is required"),
    language: z.string().min(1, "Language is required"),
    explicit: z.enum(["true", "false"]).default("false"),
    website: urlSchema,
    copyright: z.string().optional().nullable(),
    publisherId: z.string().min(1, "Publisher is required"),
    // Team fields
    host: z.string().optional().nullable(),
    editor: z.string().optional().nullable(),
    producer: z.string().optional().nullable(),
    sound_designer: z.string().optional().nullable(),
    sound_engineer: z.string().optional().nullable(),
    scriptwriter: z.string().optional().nullable(),
  });
  
  const createEpisodeSchema = z.object({
    title: titleSchema,
    description: descriptionSchema,
    podcastId: z.string().min(1, "Podcast is required"),
    audioFile: z.any().optional(), // For form handling
    audioUrl: z.string().min(1, "Audio URL is required"),
    image_url: imageUrlSchema,
    duration: z.number().min(1, "Duration is required"),
    episode_number: z.number().min(1, "Episode number is required"),
    season_number: z.number().optional().nullable(),
    publish_date: z.string().min(1, "Publish date is required"),
    type: z.string().min(1, "Episode type is required"),
    explicit: z.enum(["true", "false"]).default("false"),
    // Team fields
    host: z.string().optional().nullable(),
    editor: z.string().optional().nullable(),
    producer: z.string().optional().nullable(),
    guest: z.string().optional().nullable(),
    sound_designer: z.string().optional().nullable(),
    sound_engineer: z.string().optional().nullable(),
    scriptwriter: z.string().optional().nullable(),
  });
  
  return {
    // Basic schemas
    titleSchema,
    descriptionSchema,
    shortDescriptionSchema,
    slugSchema,
    urlSchema,
    emailSchema,
    imageUrlSchema,
    
    // Entity schemas
    createPublisherSchema,
    createPodcastSchema,
    createEpisodeSchema,
  };
};
