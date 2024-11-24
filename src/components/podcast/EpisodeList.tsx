import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatListeningTime } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Episode {
  id: string;
  title: string;
  episodeNumber: number;
  duration: number;
  listens: number;
  downloads: number;
  listeningTime: number;
  publishDate: string;
}

interface EpisodeListProps {
  episodes: Episode[];
  podcastId: string;
  sortField: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime';
  sortDirection: 'asc' | 'desc';
  onSort: (field: 'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime') => void;
}

export const EpisodeList = ({ episodes, podcastId, sortField, sortDirection, onSort }: EpisodeListProps) => {
  const navigate = useNavigate();

  const sortedEpisodes = [...episodes].sort((a, b) => {
    let valueA: string | number;
    let valueB: string | number;

    switch (sortField) {
      case 'title':
        valueA = a.title.toLowerCase();
        valueB = b.title.toLowerCase();
        return sortDirection === 'asc' 
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      case 'publishDate':
        valueA = new Date(a.publishDate).getTime();
        valueB = new Date(b.publishDate).getTime();
        break;
      case 'episodeNumber':
        valueA = a.episodeNumber;
        valueB = b.episodeNumber;
        break;
      case 'duration':
        valueA = a.duration;
        valueB = b.duration;
        break;
      case 'listens':
        valueA = a.listens;
        valueB = b.listens;
        break;
      case 'downloads':
        valueA = a.downloads;
        valueB = b.downloads;
        break;
      case 'listeningTime':
        valueA = a.listeningTime;
        valueB = b.listeningTime;
        break;
      default:
        return 0;
    }

    return sortDirection === 'asc' ? Number(valueA) - Number(valueB) : Number(valueB) - Number(valueA);
  });

  const SortButton = ({ field, children }: { field: typeof sortField, children: React.ReactNode }) => (
    <Button
      variant="ghost"
      onClick={() => onSort(field)}
      className="flex items-center gap-2 hover:bg-transparent"
    >
      {children} <ArrowUpDown className="h-4 w-4" />
    </Button>
  );

  const handleEpisodeClick = (episodeId: string) => {
    if (!podcastId || !episodeId) return;
    const validPodcastId = podcastId.trim();
    const validEpisodeId = episodeId.trim();
    if (!validPodcastId || !validEpisodeId) return;
    navigate(`/podcast/${validPodcastId}/episode/${validEpisodeId}`);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden xl:table-cell">
            <SortButton field="episodeNumber">Episode #</SortButton>
          </TableHead>
          <TableHead>
            <SortButton field="title">Title</SortButton>
          </TableHead>
          <TableHead>
            <SortButton field="publishDate">Release Date</SortButton>
          </TableHead>
          <TableHead className="hidden xl:table-cell">
            <SortButton field="duration">Duration</SortButton>
          </TableHead>
          <TableHead>
            <SortButton field="listens">Views</SortButton>
          </TableHead>
          <TableHead className="hidden xl:table-cell">
            <SortButton field="downloads">Downloads</SortButton>
          </TableHead>
          <TableHead>
            <SortButton field="listeningTime">Listening Time</SortButton>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedEpisodes.map((episode) => (
          <TableRow 
            key={episode.id}
            className="cursor-pointer hover:bg-gray-100"
            onClick={() => handleEpisodeClick(episode.id)}
          >
            <TableCell className="hidden xl:table-cell">#{episode.episodeNumber}</TableCell>
            <TableCell>{episode.title}</TableCell>
            <TableCell>{new Date(episode.publishDate).toLocaleDateString()}</TableCell>
            <TableCell className="hidden xl:table-cell">{formatListeningTime(episode.duration)}</TableCell>
            <TableCell>{episode.listens.toLocaleString()}</TableCell>
            <TableCell className="hidden xl:table-cell">{episode.downloads.toLocaleString()}</TableCell>
            <TableCell>{formatListeningTime(episode.listeningTime)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};