
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Share2, Pencil, Trash2, Rss } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { copyToClipboard } from "@/lib/clipboard";

interface PodcastHeaderProps {
  podcast: any;
  isOwner: boolean;
  onEdit: () => void;
  onDelete: () => void;
  podcastId: string;
  publisherSlug?: string;
  podcastSlug?: string;
}

export const PodcastHeader = ({
  podcast,
  isOwner,
  onEdit,
  onDelete,
  podcastId,
  publisherSlug,
  podcastSlug
}: PodcastHeaderProps) => {
  const [isRssDialogOpen, setIsRssDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rssUrl, setRssUrl] = useState("");
  const { toast } = useToast();
  
  const handleGetRssFeed = async () => {
    setIsLoading(true);
    try {
      // Decide which params to use based on available data
      let endpoint;
      if (publisherSlug && podcastSlug) {
        endpoint = `/dashboard/${publisherSlug}/${podcastSlug}/feed.xml`;
      } else {
        endpoint = `/podcast/${podcastId}/feed.xml`;
      }
      
      // Generate the RSS feed
      try {
        await supabase.functions.invoke('generate-static-rss', {
          body: {
            podcastId,
            publisherSlug,
            podcastSlug
          }
        });
      } catch (err) {
        console.error('Error generating RSS feed:', err);
        // Continue anyway - the feed might already exist
      }
      
      // Construct the RSS feed URL using the new media path
      const baseUrl = window.location.origin;
      let feedUrl;
      
      if (publisherSlug && podcastSlug) {
        // Use the new media bucket path
        feedUrl = `${baseUrl}/api/storage/media/${publisherSlug}/podcasts/${podcastSlug}/feed.xml`;
      } else {
        // Fallback to ID-based path
        feedUrl = `${baseUrl}/api/storage/media/${podcastId}/feed.xml`;
      }
      
      setRssUrl(feedUrl);
      setIsRssDialogOpen(true);
    } catch (error) {
      console.error('Error getting RSS feed:', error);
      toast({
        title: "Error",
        description: "Failed to generate RSS feed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCopyRssUrl = () => {
    copyToClipboard(rssUrl);
    toast({
      title: "Success",
      description: "RSS feed URL copied to clipboard!",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 mb-8 items-start md:items-center">
      <Avatar className="h-24 w-24 rounded-md border">
        <AvatarImage src={podcast.coverImageUrl} alt={podcast.title} />
        <AvatarFallback className="text-lg rounded-md">
          {getInitials(podcast.title)}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-1">{podcast.title}</h1>
        <p className="text-gray-500 text-sm mb-3">
          {podcast.shortDescription || podcast.description?.substring(0, 120)}
          {podcast.description?.length > 120 && "..."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={handleGetRssFeed}
            disabled={isLoading}
          >
            <Rss className="h-4 w-4" />
            {isLoading ? "Loading..." : "RSS Feed"}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={() => {
              const url = window.location.href;
              copyToClipboard(url);
              toast({
                title: "Success",
                description: "Podcast URL copied to clipboard!",
              });
            }}
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>

          {isOwner && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
                onClick={onEdit}
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1 text-red-500 hover:text-red-600"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
      
      {/* RSS Feed Dialog */}
      <AlertDialog open={isRssDialogOpen} onOpenChange={setIsRssDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>RSS Feed URL</AlertDialogTitle>
            <AlertDialogDescription>
              Use this URL to subscribe to your podcast in apps and directories:
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-gray-100 p-3 rounded-md overflow-x-auto">
            <code className="text-sm break-all">{rssUrl}</code>
          </div>
          <AlertDialogFooter>
            <Button onClick={handleCopyRssUrl} className="w-full">
              Copy to Clipboard
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
