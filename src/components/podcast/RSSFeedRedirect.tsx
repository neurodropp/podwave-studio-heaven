
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export function RSSFeedRedirect() {
  const { podcastId, publisherSlug, podcastSlug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    async function redirectToStaticRSSFeed() {
      try {
        console.log("Redirecting to static RSS feed:", { podcastId, publisherSlug, podcastSlug });

        // Determine which parameters to use for the request
        let requestParams: Record<string, string> = {};
        
        if (podcastId) {
          requestParams.podcastId = podcastId;
        } else if (publisherSlug && podcastSlug) {
          requestParams.publisherSlug = publisherSlug;
          requestParams.podcastSlug = podcastSlug;
        } else {
          throw new Error("Invalid URL parameters");
        }

        // Check if the storage bucket for RSS feeds exists
        const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
        
        if (bucketsError) {
          console.error("Error checking buckets:", bucketsError);
          throw new Error("Failed to check storage buckets");
        }
        
        const rssBucketExists = buckets.some(bucket => bucket.name === 'rss-feeds');
        
        if (!rssBucketExists) {
          console.log("RSS feeds bucket does not exist, creating it now...");
          // We'll create the bucket via the edge function to ensure proper permissions
          await supabase.functions.invoke('generate-static-rss', {
            body: { ...requestParams, createBucket: true }
          });
          
          toast({
            title: "Creating RSS Bucket",
            description: "Setting up RSS feed storage for the first time...",
          });
        }

        // Try to get the static feed URL (first check if it exists)
        let feedUrl;
        let fileExists = false;
        
        if (publisherSlug && podcastSlug) {
          // Check by slug path
          const storagePath = `${publisherSlug}/${podcastSlug}/feed.xml`;
          const { data } = await supabase.storage
            .from('rss-feeds')
            .getPublicUrl(storagePath);
            
          feedUrl = data.publicUrl;
          
          try {
            // Verify if the file exists
            const { data: fileData, error: fileError } = await supabase.storage
              .from('rss-feeds')
              .list(`${publisherSlug}/${podcastSlug}`);
              
            fileExists = !fileError && fileData && fileData.some(file => file.name === 'feed.xml');
          } catch (listError) {
            console.log("Error checking file existence:", listError);
            fileExists = false;
          }
        } else if (podcastId) {
          // Check by ID path
          const storagePath = `${podcastId}/feed.xml`;
          const { data } = await supabase.storage
            .from('rss-feeds')
            .getPublicUrl(storagePath);
            
          feedUrl = data.publicUrl;
          
          try {
            // Verify if the file exists
            const { data: fileData, error: fileError } = await supabase.storage
              .from('rss-feeds')
              .list(podcastId);
              
            fileExists = !fileError && fileData && fileData.some(file => file.name === 'feed.xml');
          } catch (listError) {
            console.log("Error checking file existence:", listError);
            fileExists = false;
          }
        }
        
        if (!fileExists) {
          // Generate the feed on-demand if it doesn't exist
          console.log("Static feed file not found, triggering generation");
          const { data: genData, error: genError } = await supabase.functions.invoke('generate-static-rss', {
            body: requestParams
          });
          
          if (genError) {
            throw new Error(`Error generating RSS feed: ${genError.message}`);
          }
          
          if (genData && genData.url) {
            feedUrl = genData.url;
          }
        }

        if (feedUrl) {
          // Redirect the browser to the static feed URL
          window.location.href = feedUrl;
        } else {
          throw new Error("Could not generate RSS feed");
        }
      } catch (err: any) {
        console.error("Error redirecting to RSS feed:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    redirectToStaticRSSFeed();
  }, [podcastId, publisherSlug, podcastSlug, navigate, toast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
        <p className="text-lg">Preparing RSS feed...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
          <p className="text-red-700">{error}</p>
          <button 
            onClick={() => navigate(-1)} 
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <p>Redirecting to RSS feed...</p>
    </div>
  );
}
