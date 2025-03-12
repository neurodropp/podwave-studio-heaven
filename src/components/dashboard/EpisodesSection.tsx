
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

export const EpisodesSection = () => {
  const navigate = useNavigate();
  const [episodeSearch, setEpisodeSearch] = useState("");
  const [sortField, setSortField] = useState<'listens'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showSearch, setShowSearch] = useState(false);

  const { data: episodes = [], isLoading } = useQuery({
    queryKey: ['episodes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            id,
            title,
            cover_image_url,
            slug,
            publishers(slug)
          )
        `)
        .order('publish_date', { ascending: false });
      
      if (error) throw error;

      return data?.map(episode => {
        const publisherSlug = episode.podcasts?.publishers?.slug;
        const podcastSlug = episode.podcasts?.slug;
        
        // Determine navigation URL (slug-based or legacy)
        let navUrl;
        if (publisherSlug && podcastSlug && episode.slug) {
          navUrl = `/dashboard/${publisherSlug}/${podcastSlug}/${episode.slug}`;
        } else {
          navUrl = `/podcast/${episode.podcasts.id}/episode/${episode.id}`;
        }
        
        return {
          id: episode.id,
          title: episode.title,
          episodeNumber: episode.episode_number,
          duration: episode.duration,
          listens: episode.view_count || 0,
          downloads: 0, // Setting a default since it might not exist in database yet
          listeningTime: episode.duration,
          publishDate: episode.publish_date,
          publish_date: episode.publish_date,
          created_at: episode.created_at,
          updated_at: episode.updated_at,
          podcastTitle: episode.podcasts.title,
          podcastId: episode.podcasts.id,
          coverImage: episode.podcasts.cover_image_url,
          onClick: () => navigate(navUrl),
          // Add slug data
          slug: episode.slug,
          podcastSlug: podcastSlug,
          publisherSlug: publisherSlug
        };
      }) || [];
    }
  });

  const filteredEpisodes = episodes.filter(episode =>
    episode.title.toLowerCase().includes(episodeSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading episodes...</div>;
  }

  return (
    <section className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold">Episodes</h2>
          <div className="flex items-center gap-2">
            <div className={cn(
              "transition-all duration-200 overflow-hidden",
              showSearch ? "w-64" : "w-0"
            )}>
              <Input
                placeholder="Search episodes..."
                value={episodeSearch}
                onChange={(e) => setEpisodeSearch(e.target.value)}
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
      <EpisodeList
        episodes={filteredEpisodes}
        podcastId=""
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={(field) => {
          if (field === sortField) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
          } else {
            setSortField('listens');
            setSortDirection('desc');
          }
        }}
      />
    </section>
  );
};
