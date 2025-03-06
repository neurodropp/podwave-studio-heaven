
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
        
        // Trigger creation via edge function
        await supabase.functions.invoke('generate-static-rss', {
          body: { 
            podcastId, 
            publisherSlug, 
            podcastSlug,
            createBucket: true 
          }
        });
      }
      
      // Determine which URL to use - slug-based or ID-based - at the root level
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

  return (
    <div>
      <Button
        variant="ghost"
        onClick={() => navigate('/dashboard')}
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
