import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Publisher } from "@/types/podcast";

export function usePublisherQuery(id: string | undefined, toast: any) {
  return useQuery({
    queryKey: ["publisher", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('publishers')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        toast({
          title: "Error",
          description: "Failed to load publisher details. Please try again.",
          variant: "destructive",
        });
        throw error;
      }

      return {
        ...data,
        profileImage: data.profile_image_url,
        contactLinks: Array.isArray(data.contact_links) 
          ? data.contact_links 
          : []
      } as Publisher;
    },
  });
}