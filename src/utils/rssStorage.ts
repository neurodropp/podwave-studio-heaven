
import { supabase } from "@/integrations/supabase/client";

/**
 * Saves an RSS feed XML file to the correct storage location
 * @param publisherSlug The publisher slug
 * @param podcastSlug The podcast slug
 * @param feedXml The XML content of the RSS feed
 * @returns The public URL of the saved RSS feed
 */
export async function saveRssFeed(publisherSlug: string, podcastSlug: string, feedXml: string): Promise<string> {
  // Create a path in the format publisherSlug/podcastSlug/feed.xml
  const filePath = `${publisherSlug}/${podcastSlug}/feed.xml`;
  
  try {
    // First check if the rss-feeds bucket exists
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Error checking buckets:', bucketsError);
      throw bucketsError;
    }
    
    const rssBucketExists = buckets.some(bucket => bucket.name === 'rss-feeds');
    
    if (!rssBucketExists) {
      console.log('Creating rss-feeds bucket...');
      // Create the bucket if it doesn't exist
      const { error: createError } = await supabase.storage.createBucket('rss-feeds', {
        public: true
      });
      
      if (createError) {
        console.error('Error creating bucket:', createError);
        throw createError;
      }
    }
    
    // Upload the XML file to the rss-feeds bucket
    const { error } = await supabase.storage
      .from('rss-feeds')
      .upload(filePath, feedXml, {
        contentType: 'application/rss+xml',
        upsert: true
      });
    
    if (error) {
      console.error('Error saving RSS feed:', error);
      throw error;
    }
    
    // Get the public URL of the feed
    const { data: { publicUrl } } = supabase.storage
      .from('rss-feeds')
      .getPublicUrl(filePath);
    
    return publicUrl;
  } catch (error) {
    console.error('Error in saveRssFeed:', error);
    throw error;
  }
}

/**
 * Gets the public URL of an RSS feed without uploading it
 * @param publisherSlug The publisher slug
 * @param podcastSlug The podcast slug
 * @returns The public URL of the RSS feed
 */
export function getRssFeedUrl(publisherSlug: string, podcastSlug: string): string {
  const filePath = `${publisherSlug}/${podcastSlug}/feed.xml`;
  
  const { data: { publicUrl } } = supabase.storage
    .from('rss-feeds')
    .getPublicUrl(filePath);
  
  return publicUrl;
}
