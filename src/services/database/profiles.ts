import { supabase } from '@/integrations/supabase/client';

export const createUserProfile = async (userData: {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
}) => {
  const { data, error } = await supabase
    .from('profiles')
    .insert(userData)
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