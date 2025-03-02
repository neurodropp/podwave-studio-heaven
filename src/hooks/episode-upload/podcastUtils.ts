
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/hooks/useWizardState";
import { supabase } from "@/integrations/supabase/client";

/**
 * Fetches podcast details and auto-fills team member fields
 */
export async function fetchPodcastDetails(
  podcastId: string,
  form: UseFormReturn<EpisodeFormValues>
): Promise<void> {
  try {
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .single();
      
    if (error) throw error;
    
    if (data) {
      console.log("Fetched podcast details:", data);
      
      // Auto-fill team members from podcast
      if (data.host) form.setValue('host', data.host);
      if (data.editor) form.setValue('editor', data.editor);
      if (data.producer) form.setValue('producer', data.producer);
      if (data.sound_designer) form.setValue('sound_designer', data.sound_designer);
      if (data.sound_engineer) form.setValue('sound_engineer', data.sound_engineer);
      if (data.scriptwriter) form.setValue('scriptwriter', data.scriptwriter);
    }
  } catch (error) {
    console.error("Error fetching podcast details:", error);
  }
}
