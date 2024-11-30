import { Input } from "@/components/ui/input";
import { useState } from "react";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DashboardAnalytics } from "./DashboardAnalytics";

export const PodcastsSection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [podcastSearch, setPodcastSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const { data: podcasts = [], isLoading } = useQuery({
    queryKey: ['podcasts'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error('Not authenticated');
      }

      // First get the user's publishers
      const { data: userPublishers } = await supabase
        .from('publishers')
        .select('id')
        .eq('user_id', session.user.id);

      if (!userPublishers?.length) return [];

      const publisherIds = userPublishers.map(pub => pub.id);

      // Then get podcasts for those publishers
      const { data: podcastsData, error: podcastsError } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .in('publisher_id', publisherIds);

      if (podcastsError) throw podcastsError;

      return podcastsData?.map(podcast => ({
        id: podcast.id,
        title: podcast.title,
        description: podcast.short_description || podcast.description,
        coverImage: podcast.cover_image_url || '/placeholder.svg',
        episodeCount: podcast.episodes?.length || 0,
        totalListens: 0,
        totalDownloads: 0,
        totalListeningTime: podcast.episodes?.reduce((acc: number, episode: any) => 
          acc + (episode.duration || 0), 0) || 0
      })) || [];
    }
  });

  const filteredPodcasts = podcasts.filter(podcast =>
    podcast.title.toLowerCase().includes(podcastSearch.toLowerCase()) ||
    podcast.description.toLowerCase().includes(podcastSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading podcasts...</div>;
  }

  const handlePodcastClick = (podcastId: string) => {
    // Validate UUID format before navigation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(podcastId)) {
      toast({
        title: "Error",
        description: "Invalid podcast ID format. Please try again or contact support.",
        variant: "destructive",
      });
      return;
    }
    navigate(`/podcast/${podcastId}`);
  };

  return (
    <section>
      <DashboardAnalytics />
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold">Podcasts</h2>
          <div className="flex items-center gap-2">
            <div className={cn(
              "transition-all duration-200 overflow-hidden",
              showSearch ? "w-64" : "w-0"
            )}>
              <Input
                placeholder="Search podcasts..."
                value={podcastSearch}
                onChange={(e) => setPodcastSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSearch(!showSearch)}
              className="shrink-0"
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      <PodcastGrid 
        podcasts={filteredPodcasts}
        onPodcastClick={handlePodcastClick}
      />
    </section>
  );
};