import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Tables = Database['public']['Tables'];

export const createPodcast = async (podcastData: Omit<Tables['podcasts']['Insert'], 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('podcasts')
    .insert(podcastData)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getPodcastsByPublisherId = async (publisherId: string) => {
  const { data, error } = await supabase
    .from('podcasts')
    .select('*')
    .eq('publisher_id', publisherId);
  
  if (error) throw error;
  return data;
};

export const updatePodcast = async (id: string, podcastData: Partial<Tables['podcasts']['Update']>) => {
  const { data, error } = await supabase
    .from('podcasts')
    .update(podcastData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deletePodcast = async (id: string) => {
  const { error } = await supabase
    .from('podcasts')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};