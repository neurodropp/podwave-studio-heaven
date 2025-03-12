
import { UseFormReturn } from "react-hook-form";
import { supabase } from "@/integrations/supabase/client";

/**
 * Fetches podcast details and populates form fields with team data
 */
export async function fetchPodcastDetails(podcastId: string, form: UseFormReturn<any>) {
  try {
    const { data, error } = await supabase
      .from('podcasts')
      .select(`
        title,
        publisher_id,
        host,
        editor,
        producer,
        sound_designer,
        sound_engineer,
        scriptwriter,
        publishers(slug, name)
      `)
      .eq('id', podcastId)
      .single();
    
    if (error) throw error;
    
    // Populate form with team data from podcast
    if (data) {
      form.setValue('host', form.getValues('host') || data.host);
      form.setValue('editor', form.getValues('editor') || data.editor);
      form.setValue('producer', form.getValues('producer') || data.producer);
      form.setValue('sound_designer', form.getValues('sound_designer') || data.sound_designer);
      form.setValue('sound_engineer', form.getValues('sound_engineer') || data.sound_engineer);
      form.setValue('scriptwriter', form.getValues('scriptwriter') || data.scriptwriter);
    }
    
    return data;
  } catch (error) {
    console.error("Error fetching podcast details:", error);
    return null;
  }
}

/**
 * Gets publisher and podcast slugs from podcast ID
 */
export async function getPodcastAndPublisherSlugs(podcastId: string): Promise<{
  publisherSlug: string | null;
  podcastSlug: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('podcasts')
      .select(`
        slug,
        publishers(slug)
      `)
      .eq('id', podcastId)
      .single();
    
    if (error) throw error;
    
    let publisherSlug = null;
    if (data?.publishers) {
      const publisherData = data.publishers as { slug?: string } | { slug?: string }[];
      
      if (Array.isArray(publisherData)) {
        publisherSlug = publisherData[0]?.slug || null;
      } else {
        publisherSlug = publisherData.slug || null;
      }
    }
    
    return {
      publisherSlug,
      podcastSlug: data?.slug || null
    };
  } catch (error) {
    console.error("Error getting slugs:", error);
    return {
      publisherSlug: null,
      podcastSlug: null
    };
  }
}
