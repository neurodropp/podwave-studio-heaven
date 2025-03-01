
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generateRSSFeed } from "@/utils/rssGenerator";

export const RSSFeedRedirect = () => {
  const { podcastId } = useParams();
  const { toast } = useToast();
  
  useEffect(() => {
    const generateAndDisplayRSS = async () => {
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
            episodes (*),
            publishers!inner (name, email)
          `)
          .eq('id', podcastId)
          .single();

        if (podcastError || !podcast) {
          throw new Error(podcastError?.message || 'Podcast not found');
        }

        // Get the publisher info for owner details
        const publisherName = podcast.publishers?.name;
        const publisherEmail = podcast.publishers?.email;

        // Map categories
        const category = podcast.category;
        const category2 = podcast.category_2;
        const category3 = podcast.category_3;

        // Generate RSS XML
        const rssXml = generateRSSFeed({
          id: podcast.id,
          title: podcast.title,
          description: podcast.description,
          subtitle: podcast.short_description,
          author: podcast.author,
          coverImageUrl: podcast.cover_image_url,
          category: podcast.category,
          category2: podcast.category_2,
          category3: podcast.category_3,
          language: podcast.language,
          explicit: podcast.explicit,
          copyright: podcast.copyright,
          website: podcast.website,
          ownerName: publisherName,
          ownerEmail: publisherEmail,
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
            imageUrl: episode.image_url,
            author: episode.author || podcast.author,
            subtitle: episode.short_description || '',
            summary: episode.description,
            guid: `${podcast.id}_${episode.id}`
          }))
        });

        // Create blob and display in browser
        const blob = new Blob([rssXml], { type: 'application/xml' });
        const url = window.URL.createObjectURL(blob);
        
        // Set the document content type to XML
        document.documentElement.innerHTML = '';
        document.documentElement.appendChild(document.createElement('pre')).textContent = rssXml;
        
        // Set proper XML content type
        const meta = document.createElement('meta');
        meta.setAttribute('http-equiv', 'Content-Type');
        meta.setAttribute('content', 'application/xml');
        document.head.appendChild(meta);

        // Clean up the blob URL
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating RSS feed:', error);
        toast({
          title: "Error",
          description: "Failed to generate RSS feed",
          variant: "destructive",
        });
      }
    };

    generateAndDisplayRSS();
  }, [podcastId, toast]);

  return null;
};
