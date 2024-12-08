import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Tables = Database['public']['Tables'];

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-')      // Replace multiple - with single -
    .replace(/^-+/, '')          // Trim - from start of text
    .replace(/-+$/, '');         // Trim - from end of text
}

export const createEpisode = async (episodeData: Omit<Tables['episodes']['Insert'], 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('episodes')
    .insert(episodeData)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getEpisodesByPodcastId = async (podcastId: string) => {
  const { data, error } = await supabase
    .from('episodes')
    .select('*')
    .eq('podcast_id', podcastId)
    .order('publish_date', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateEpisode = async (id: string, episodeData: Partial<Tables['episodes']['Update']>) => {
  const { data, error } = await supabase
    .from('episodes')
    .update(episodeData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteEpisode = async (id: string) => {
  const { error } = await supabase
    .from('episodes')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};
