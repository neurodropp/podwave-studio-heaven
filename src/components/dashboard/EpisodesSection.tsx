import { Input } from "@/components/ui/input";
import { useState } from "react";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const EpisodesSection = () => {
  const [episodeSearch, setEpisodeSearch] = useState("");
  const [sortField, setSortField] = useState<'listens'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: episodes = [], isLoading } = useQuery({
    queryKey: ['episodes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            title,
            cover_image_url
          )
        `)
        .order('publish_date', { ascending: false });
      
      if (error) throw error;

      return data?.map(episode => ({
        ...episode,
        podcastTitle: episode.podcasts.title,
        coverImage: episode.podcasts.cover_image_url,
        listens: 0, // These would come from analytics table
        downloads: 0, // These would come from analytics table
        listeningTime: episode.duration || 0
      })) || [];
    }
  });

  const filteredEpisodes = episodes.filter(episode =>
    episode.title.toLowerCase().includes(episodeSearch.toLowerCase()) ||
    episode.description.toLowerCase().includes(episodeSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading episodes...</div>;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Episodes</h2>
      </div>
      <div className="mb-4">
        <Input
          placeholder="Search episodes..."
          value={episodeSearch}
          onChange={(e) => setEpisodeSearch(e.target.value)}
          className="max-w-sm"
        />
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