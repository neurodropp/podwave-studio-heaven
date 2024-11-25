import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface EpisodeHeaderProps {
  title: string;
  podcastId: string;
  episodeId: string;
  onDeleteClick: () => void;
}

export const EpisodeHeader = ({ title, podcastId, episodeId, onDeleteClick }: EpisodeHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate(`/podcast/${podcastId}`)}
          className="p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      </div>
      <div className="flex gap-4">
        <Button onClick={() => {
          if (!podcastId || !episodeId) return;
          navigate(`/edit-episode/${podcastId}/${episodeId}`);
        }}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Episode
        </Button>
        <Button
          variant="destructive"
          onClick={onDeleteClick}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Episode
        </Button>
      </div>
    </div>
  );
};