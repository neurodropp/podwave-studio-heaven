import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const RSSFeedRedirect = () => {
  const { podcastId } = useParams();
  const { toast } = useToast();
  
  useEffect(() => {
    const checkPodcast = async () => {
      if (!podcastId) {
        toast({
          title: "Error",
          description: "No podcast ID provided",
          variant: "destructive",
        });
        return;
      }

      try {
        const { data, error } = await supabase
          .from('podcasts')
          .select('id')
          .eq('id', podcastId)
          .single();

        if (error || !data) {
          toast({
            title: "Error",
            description: "Podcast not found",
            variant: "destructive",
          });
          return;
        }

        // If podcast exists, redirect to the feed URL
        const feedUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss-feed?podcastId=${podcastId}`;
        window.location.href = feedUrl;
      } catch (error) {
        console.error('Error checking podcast:', error);
        toast({
          title: "Error",
          description: "Failed to load RSS feed",
          variant: "destructive",
        });
      }
    };

    checkPodcast();
  }, [podcastId, toast]);

  return null;
};