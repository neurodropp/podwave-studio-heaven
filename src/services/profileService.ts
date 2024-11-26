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
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    // If profile exists, return it
    if (existingProfile) {
      return {
        id: existingProfile.id,
        email: existingProfile.email,
        first_name: existingProfile.first_name,
        last_name: existingProfile.last_name,
        username: existingProfile.username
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

    if (createError) throw createError;

    return {
      id: newProfile.id,
      email: newProfile.email,
      first_name: newProfile.first_name,
      last_name: newProfile.last_name,
      username: newProfile.username
    };
  } catch (error) {
    console.error('Error in getOrCreateProfile:', error);
    throw error;
  }
}

export async function updateProfile(userId: string, data: Partial<Profile>) {
  try {
    // First update the auth user
    const { error: authError } = await supabase.auth.updateUser({
      email: data.email, // This will update the actual email
      data: {
        first_name: data.first_name,
        last_name: data.last_name,
        username: data.username
      }
    });

    if (authError) throw authError;

    // Then update the profile in the profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (profileError) throw profileError;

    // Return the updated profile
    const { data: updatedProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;
    return updatedProfile;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}