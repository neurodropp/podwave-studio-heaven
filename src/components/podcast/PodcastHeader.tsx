import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash, Rss } from "lucide-react";

interface PodcastHeaderProps {
  title: string;
  onBack: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  podcastId?: string;
}

export const PodcastHeader = ({ 
  title, 
  onBack, 
  onEdit, 
  onDelete,
  podcastId 
}: PodcastHeaderProps) => {
  const handleRSSClick = () => {
    if (podcastId) {
      window.open(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss-feed?podcastId=${podcastId}`, '_blank');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {podcastId && (
          <Button
            variant="outline"
            size="icon"
            onClick={handleRSSClick}
          >
            <Rss className="h-4 w-4" />
          </Button>
        )}
        {onEdit && (
          <Button
            variant="outline"
            size="icon"
            onClick={onEdit}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="outline"
            size="icon"
            onClick={onDelete}
          >
            <Trash className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};