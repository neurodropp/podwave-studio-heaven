import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const supabaseUrl = "https://fklulgnyjitkukgnyenp.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZrbHVsZ255aml0a3VrZ255ZW5wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI0NDUzMDUsImV4cCI6MjA0ODAyMTMwNX0.d14L0crig_MosSUplZC5LxkH0L53AEVd3FiDK9AT5cI";

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});