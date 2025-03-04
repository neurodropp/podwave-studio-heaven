
/**
 * Convert a string to a URL-friendly slug
 * @param text The text to convert to a slug
 * @returns A lowercase, hyphenated slug
 */
export const generateSlug = (text: string): string => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars except spaces and hyphens
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
    .trim()                    // Trim leading/trailing spaces
    .replace(/^-+|-+$/g, ''); // Trim hyphens from start and end
};

/**
 * Validate if a string is a valid slug
 * @param slug The slug to validate
 * @returns Boolean indicating if the slug is valid
 */
export const isValidSlug = (slug: string): boolean => {
  if (!slug) return false;
  
  // Check if slug contains only lowercase letters, numbers, and hyphens
  // and doesn't start or end with a hyphen
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
};

/**
 * Generate a fallback URL for compatibility with legacy routes
 * @param type The type of entity ('publisher', 'podcast', 'episode')
 * @param id The entity ID
 * @returns A URL string using the legacy format
 */
export const generateLegacyUrl = (type: 'publisher' | 'podcast' | 'episode', id: string): string => {
  switch (type) {
    case 'publisher':
      return `/p/publisher/${id}`;
    case 'podcast':
      return `/p/podcast/${id}`;
    case 'episode':
      return `/p/episode/${id}`;
    default:
      return '/';
  }
};
