import { Input } from "@/components/ui/input";
import { useState } from "react";
import { EpisodeList } from "@/components/podcast/EpisodeList";

export const EpisodesSection = () => {
  const [episodeSearch, setEpisodeSearch] = useState("");
  const [sortField, setSortField] = useState<'listens'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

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
        episodes={[]} // Replace with filtered episodes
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