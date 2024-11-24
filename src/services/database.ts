import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Tables = Database['public']['Tables'];

// User profile operations
export const createUserProfile = async (userData: {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
}) => {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userData.id,
      email: userData.email,
      first_name: userData.first_name,
      last_name: userData.last_name
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getUserProfile = async (id: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
};

// Publisher operations
export const createPublisher = async (publisherData: Omit<Tables['publishers']['Insert'], 'id' | 'created_at' | 'updated_at'>) => {
  // First ensure the user profile exists
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Check if profile exists, if not create it
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    await createUserProfile({
      id: user.id,
      email: user.email || '',
      first_name: user.user_metadata?.first_name || '',
      last_name: user.user_metadata?.last_name || ''
    });
  }

  // Now create the publisher
  const { data, error } = await supabase
    .from('publishers')
    .insert(publisherData)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getPublishersByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from('publishers')
    .select('*')
    .eq('user_id', userId);
  
  if (error) throw error;
  return data;
};

// Podcast operations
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

// Episode operations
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

// Update operations
export const updateUser = async (id: string, userData: Partial<Tables['users']['Update']>) => {
  const { data, error } = await supabase
    .from('users')
    .update(userData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updatePublisher = async (id: string, publisherData: Partial<Tables['publishers']['Update']>) => {
  const { data, error } = await supabase
    .from('publishers')
    .update(publisherData)
    .eq('id', id)
    .select()
    .single();
  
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

// Delete operations
export const deletePublisher = async (id: string) => {
  const { error } = await supabase
    .from('publishers')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};

export const deletePodcast = async (id: string) => {
  const { error } = await supabase
    .from('podcasts')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};

export const deleteEpisode = async (id: string) => {
  const { error } = await supabase
    .from('episodes')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};