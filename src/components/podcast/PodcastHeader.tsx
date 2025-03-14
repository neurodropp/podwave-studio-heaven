
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash, Rss } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

interface PodcastHeaderProps {
  title: string;
  podcastId: string;
  publisherSlug?: string;
  podcastSlug?: string;
  onBack: () => void;
  onDelete?: () => void;
}

export const PodcastHeader = ({ 
  title, 
  onBack,
  onDelete,
  podcastId,
  publisherSlug,
  podcastSlug
}: PodcastHeaderProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const useSlugUrls = !!(publisherSlug && podcastSlug);
  
  const handleRSSClick = async () => {
    try {
      // Check if the RSS feeds bucket exists first
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
      
      if (bucketsError) {
        throw new Error("Could not check storage buckets");
      }

      const rssBucketExists = buckets.some(bucket => bucket.name === 'rss-feeds');
      
      if (!rssBucketExists) {
        toast({
          title: "Setting up RSS feed",
          description: "This is the first time accessing the RSS feed. Setting up the storage...",
        });
        
        // Create the bucket if it doesn't exist
        const { error: createError } = await supabase.storage.createBucket('rss-feeds', {
          public: true
        });
        
        if (createError) {
          throw createError;
        }
      }

      // Generate the RSS feed
      await generateRSSFeed(podcastId, publisherSlug, podcastSlug);
      
      // Determine which URL to use - slug-based or ID-based
      if (useSlugUrls) {
        window.open(`/${publisherSlug}/${podcastSlug}/feed.xml`, '_blank');
      } else if (podcastId) {
        window.open(`/podcast/${podcastId}/feed.xml`, '_blank');
      }
    } catch (error) {
      console.error("Error opening RSS feed:", error);
      toast({
        title: "Error",
        description: "There was a problem accessing the RSS feed. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getEditUrl = () => {
    return useSlugUrls
      ? `/dashboard/${publisherSlug}/${podcastSlug}/edit`
      : `/edit-podcast/${podcastId}`;
  };
  
  // Helper function to generate the RSS feed
  const generateRSSFeed = async (
    podcastId: string, 
    publisherSlug?: string, 
    podcastSlug?: string
  ) => {
    try {
      // Fetch podcast data including episodes
      const { data: podcast, error: podcastError } = await supabase
        .from('podcasts')
        .select(`
          *,
          publishers (
            name,
            slug
          ),
          episodes (*)
        `)
        .eq('id', podcastId)
        .single();
      
      if (podcastError) {
        throw podcastError;
      }
      
      if (!podcast) {
        throw new Error('Podcast not found');
      }
      
      // Format the data for the RSS feed generator
      const podcastData = {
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
          imageUrl: episode.image_url,
          guid: episode.slug || episode.id
        })),
        publisherSlug: publisherSlug || (podcast.publishers?.slug || ''),
        podcastSlug: podcastSlug || podcast.slug
      };
      
      // Generate the RSS feed XML
      const { generateRSSFeed } = await import('@/utils/rssGenerator');
      const xmlContent = generateRSSFeed(podcastData);
      
      // Save the RSS feed to storage
      const { saveRssFeed } = await import('@/utils/rssStorage');
      const pubSlug = publisherSlug || podcastData.publisherSlug || podcastId;
      const podSlug = podcastSlug || podcastData.podcastSlug || 'feed';
      
      const feedUrl = await saveRssFeed(pubSlug, podSlug, xmlContent);
      console.log('RSS feed saved at:', feedUrl);
      
      return feedUrl;
    } catch (error) {
      console.error('Error generating RSS feed:', error);
      throw error;
    }
  };

  return (
    <div>
      <Button
        variant="ghost"
        onClick={onBack}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>
      
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-10 px-4 bg-white hover:bg-gray-100 text-black font-medium rounded-lg flex items-center gap-2 border border-gray-200"
            onClick={handleRSSClick}
          >
            <Rss className="h-5 w-5" />
            RSS Feed
          </Button>
          <Button
            className="h-10 px-4 bg-black hover:bg-gray-800 text-white font-medium rounded-lg flex items-center gap-2"
            onClick={() => navigate(getEditUrl())}
          >
            <Pencil className="h-5 w-5" />
            Edit Podcast
          </Button>
          {onDelete && (
            <Button
              variant="destructive"
              className="h-10 px-4 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg flex items-center gap-2"
              onClick={onDelete}
            >
              <Trash className="h-5 w-5" />
              Delete Podcast
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
