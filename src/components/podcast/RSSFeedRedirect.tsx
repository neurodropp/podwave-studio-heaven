
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generateRSSFeed } from "@/utils/rssGenerator";

export const RSSFeedRedirect = () => {
  const params = useParams();
  const podcastId = params.podcastId;
  const publisherSlug = params.publisherSlug;
  const podcastSlug = params.podcastSlug;
  
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const generateAndDisplayRSS = async () => {
      try {
        setIsLoading(true);
        
        // Determine if we're using the new slug-based URL or legacy ID-based URL
        let podcastQuery;
        
        if (publisherSlug && podcastSlug) {
          // Slug-based URL: /:publisherSlug/:podcastSlug/feed.xml
          podcastQuery = supabase
            .from('podcasts')
            .select(`
              *,
              episodes (*),
              publishers!inner (name, email, slug)
            `)
            .eq('slug', podcastSlug)
            .single();
        } else if (podcastId) {
          // Legacy ID-based URL: /podcast/:podcastId/feed.xml
          podcastQuery = supabase
            .from('podcasts')
            .select(`
              *,
              episodes (*),
              publishers!inner (name, email, slug)
            `)
            .eq('id', podcastId)
            .single();
        } else {
          throw new Error("No podcast identifier provided");
        }
        
        // Execute the query
        const { data: podcast, error: podcastError } = await podcastQuery;

        if (podcastError || !podcast) {
          throw new Error(podcastError?.message || 'Podcast not found');
        }

        // Get the publisher info for owner details
        const publisherName = podcast.publishers?.name;
        const publisherEmail = podcast.publishers?.email;
        const publisherSlug = podcast.publishers?.slug;

        // Generate RSS XML with publisher and podcast slugs for self-reference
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
          publisherSlug: publisherSlug,
          podcastSlug: podcast.slug,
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

        // Set the document's content type to XML
        document.getElementsByTagName('html')[0].setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
        
        // Clear the current document and write the XML content
        document.open('text/xml');
        document.write(rssXml);
        document.close();
        
        // Set the Content-Type header for XML
        const meta = document.createElement('meta');
        meta.httpEquiv = 'Content-Type';
        meta.content = 'application/xml; charset=utf-8';
        document.head.appendChild(meta);
        
        // Set document title
        document.title = `RSS Feed - ${podcast.title}`;
        
      } catch (error) {
        console.error('Error generating RSS feed:', error);
        toast({
          title: "Error",
          description: "Failed to generate RSS feed: " + (error instanceof Error ? error.message : 'Unknown error'),
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    generateAndDisplayRSS();
  }, [podcastId, publisherSlug, podcastSlug, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Loading RSS Feed...</h2>
          <p className="text-gray-500">Please wait while we generate your podcast RSS feed.</p>
        </div>
      </div>
    );
  }

  return null;
};
