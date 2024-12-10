import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generateRSSFeed } from "@/utils/rssGenerator";

export const RSSFeedRedirect = () => {
  const { podcastId } = useParams();
  const { toast } = useToast();
  
  useEffect(() => {
    const generateAndDownloadRSS = async () => {
      if (!podcastId) {
        toast({
          title: "Error",
          description: "No podcast ID provided",
          variant: "destructive",
        });
        return;
      }

      try {
        // Fetch podcast data
        const { data: podcast, error: podcastError } = await supabase
          .from('podcasts')
          .select(`
            *,
            episodes (*)
          `)
          .eq('id', podcastId)
          .single();

        if (podcastError || !podcast) {
          throw new Error(podcastError?.message || 'Podcast not found');
        }

        // Generate RSS XML
        const rssXml = generateRSSFeed({
          id: podcast.id,
          title: podcast.title,
          description: podcast.description,
          author: podcast.author,
          coverImageUrl: podcast.cover_image_url,
          category: podcast.category,
          language: podcast.language,
          explicit: podcast.explicit,
          copyright: podcast.copyright,
          website: podcast.website,
          episodes: podcast.episodes.map((episode: any) => ({
            title: episode.title,
            description: episode.description,
            audioUrl: episode.audio_url,
            duration: episode.duration,
            publishDate: episode.publish_date,
            episodeNumber: episode.episode_number,
            season: episode.season_number,
            type: episode.type,
            explicit: episode.explicit,
            imageUrl: episode.image_url
          }))
        });

        // Create blob and download
        const blob = new Blob([rssXml], { type: 'application/xml' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `podcast-${podcastId}-feed.xml`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        // Close the window/tab
        window.close();
      } catch (error) {
        console.error('Error generating RSS feed:', error);
        toast({
          title: "Error",
          description: "Failed to generate RSS feed",
          variant: "destructive",
        });
      }
    };

    generateAndDownloadRSS();
  }, [podcastId, toast]);

  return null;
};