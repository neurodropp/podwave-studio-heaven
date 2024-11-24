import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Tables = Database['public']['Tables'];

export const createPublisher = async (publisherData: Omit<Tables['publishers']['Insert'], 'id' | 'created_at' | 'updated_at'>) => {
  // First ensure the user profile exists
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Check if profile exists
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    // Create profile if it doesn't exist
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email || '',
        first_name: user.user_metadata?.first_name || '',
        last_name: user.user_metadata?.last_name || ''
      });
    
    if (profileError) throw profileError;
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