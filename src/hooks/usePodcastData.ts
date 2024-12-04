import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export const usePodcastData = (id: string | undefined) => {
  const { toast } = useToast();
  const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '');

  return useQuery({
    queryKey: ["podcast", id],
    queryFn: async () => {
      if (!isValidUUID) {
        throw new Error("Invalid podcast ID format");
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          publisher:publishers(id, name)
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      if (!data) throw new Error('Podcast not found');
      
      return {
        ...data,
        explicit: data.explicit ? 'true' : 'false',
        publisherId: data.publisher_id,
        coverImageUrl: data.cover_image_url,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        shortDescription: data.short_description
      };
    },
    enabled: isValidUUID,
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load podcast details",
        variant: "destructive",
      });
    }
  });
};