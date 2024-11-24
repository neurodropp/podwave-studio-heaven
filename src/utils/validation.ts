import { supabase } from "@/integrations/supabase/client";

export const validatePassword = (password: string): string[] => {
  const errors: string[] = [];
  if (password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }
  return errors;
};

export const validateSignupForm = (formData: {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  username: string;
}): string[] => {
  const errors: string[] = [];
  
  if (!formData.email) errors.push("Email is required");
  if (!formData.firstName) errors.push("First name is required");
  if (!formData.lastName) errors.push("Last name is required");
  if (!formData.username) errors.push("Username is required");
  
  const passwordErrors = validatePassword(formData.password);
  errors.push(...passwordErrors);

  if (formData.password !== formData.confirmPassword) {
    errors.push("Passwords do not match");
  }

  return errors;
};

export const checkUsernameAvailability = async (username: string): Promise<boolean> => {
  if (!username) return false;
  
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username)
      .maybeSingle();

    if (profileError) {
      console.error('Error checking username in profiles:', profileError);
      return false;
    }

    // If username exists in profiles, it's taken
    return !profileData;
  } catch (error) {
    console.error('Error checking username availability:', error);
    return false;
  }
};

export const checkEmailAvailability = async (email: string): Promise<boolean> => {
  if (!email) return false;
  
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (profileError) {
      console.error('Error checking email in profiles:', profileError);
      return false;
    }

    // If email exists in profiles, it's taken
    return !profileData;
  } catch (error) {
    console.error('Error checking email availability:', error);
    return false;
  }
};