import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { getOrCreateProfile } from '../profileService';

type Tables = Database['public']['Tables'];

export const createPublisher = async (publisherData: Omit<Tables['publishers']['Insert'], 'id' | 'created_at' | 'updated_at'>) => {
  // First ensure the user profile exists
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Ensure profile exists before creating publisher
  await getOrCreateProfile(user.id, user.email || '');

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

export const deletePublisher = async (id: string) => {
  const { error } = await supabase
    .from('publishers')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};