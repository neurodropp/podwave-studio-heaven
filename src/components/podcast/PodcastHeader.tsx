import { Button } from "@/components/ui/button";
import { Edit, Rss, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PodcastHeaderProps {
  title: string;
  id: string;
  onDelete: () => void;
}

export const PodcastHeader = ({ title, id, onDelete }: PodcastHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      <div className="flex gap-4">
        <Button variant="outline">
          <Rss className="mr-2 h-4 w-4" />
          RSS Feed
        </Button>
        <Button onClick={() => navigate(`/edit-podcast/${id}`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Podcast
        </Button>
        <Button
          variant="destructive"
          onClick={onDelete}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Podcast
        </Button>
      </div>
    </div>
  );
};