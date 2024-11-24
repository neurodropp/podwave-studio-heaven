import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  username: string | null;
}

interface DbProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  updated_at: string;
}

export async function getOrCreateProfile(userId: string, userEmail: string): Promise<Profile> {
  try {
    // Try to get existing profile
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    if (profile) {
      return {
        id: profile.id,
        email: profile.email,
        first_name: profile.first_name,
        last_name: profile.last_name,
        username: null
      };
    }

    // Create new profile if none exists
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        email: userEmail,
        first_name: '',
        last_name: '',
      })
      .select()
      .single();

    if (createError) {
      throw createError;
    }

    return {
      id: newProfile.id,
      email: newProfile.email,
      first_name: newProfile.first_name,
      last_name: newProfile.last_name,
      username: null
    };
  } catch (error) {
    console.error('Error in getOrCreateProfile:', error);
    throw error;
  }
}

export async function updateProfile(userId: string, data: Partial<Profile>) {
  const { error } = await supabase
    .from('profiles')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    throw error;
  }
}