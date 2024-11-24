import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type Tables = Database['public']['Tables'];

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

export const updateProfile = async (id: string, userData: Partial<Tables['profiles']['Update']>) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(userData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};