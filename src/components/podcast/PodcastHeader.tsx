import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash, Rss } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PodcastHeaderProps {
  title: string;
  podcastId: string;
  onBack: () => void;
  onDelete?: () => void;
}

export const PodcastHeader = ({ 
  title, 
  onBack,
  onDelete,
  podcastId 
}: PodcastHeaderProps) => {
  const navigate = useNavigate();
  
  const handleRSSClick = () => {
    if (podcastId) {
      navigate(`/podcast/${podcastId}/feed.xml`);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="h-10"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {podcastId && (
          <Button
            className="h-10 bg-white hover:bg-gray-100 text-black font-medium rounded-lg flex items-center gap-2 border border-gray-200"
            onClick={handleRSSClick}
          >
            <Rss className="h-5 w-5" />
            RSS Feed
          </Button>
        )}
        {podcastId && (
          <Button
            className="h-10 bg-black hover:bg-gray-800 text-white font-medium rounded-lg flex items-center gap-2"
            onClick={() => navigate(`/edit-podcast/${podcastId}`)}
          >
            <Pencil className="h-5 w-5" />
            Edit Podcast
          </Button>
        )}
        {onDelete && (
          <Button
            className="h-10 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg flex items-center gap-2"
            onClick={onDelete}
          >
            <Trash className="h-5 w-5" />
            Delete Podcast
          </Button>
        )}
      </div>
    </div>
  );
};