import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatListeningTime } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface Episode {
  id: string;
  title: string;
  listens: number;
  downloads: number;
  listeningTime: number;
  publishDate: string;
}

interface EpisodeListProps {
  episodes: Episode[];
  podcastId: string;
  sortField: 'listens' | 'downloads' | 'episodes' | 'listeningTime';
  sortDirection: 'asc' | 'desc';
}

export const EpisodeList = ({ episodes, podcastId, sortField, sortDirection }: EpisodeListProps) => {
  const navigate = useNavigate();

  const sortedEpisodes = [...episodes].sort((a, b) => {
    let valueA: number;
    let valueB: number;

    switch (sortField) {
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

    return sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Publish Date</TableHead>
          <TableHead>Views</TableHead>
          <TableHead>Downloads</TableHead>
          <TableHead>Listening Time</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedEpisodes.map((episode) => (
          <TableRow 
            key={episode.id}
            className="cursor-pointer hover:bg-gray-100"
            onClick={() => navigate(`/podcast/${podcastId}/episode/${episode.id}`)}
          >
            <TableCell>{episode.title}</TableCell>
            <TableCell>{new Date(episode.publishDate).toLocaleDateString()}</TableCell>
            <TableCell>{episode.listens.toLocaleString()}</TableCell>
            <TableCell>{episode.downloads.toLocaleString()}</TableCell>
            <TableCell>{formatListeningTime(episode.listeningTime)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};