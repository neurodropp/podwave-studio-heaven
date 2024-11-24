import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  username: string | null;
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
        ...profile,
        username: profile.username || null
      } as Profile;
    }

    // Create new profile if none exists
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        email: userEmail,
        first_name: '',
        last_name: '',
        username: null
      })
      .select()
      .single();

    if (createError) {
      throw createError;
    }

    return {
      ...newProfile,
      username: newProfile.username || null
    } as Profile;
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