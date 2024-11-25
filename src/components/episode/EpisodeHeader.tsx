import { Button } from "@/components/ui/button";
import { Edit, ArrowLeft, Trash2 } from "lucide-react";

interface EpisodeHeaderProps {
  title: string;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const EpisodeHeader = ({ title, onBack, onEdit, onDelete }: EpisodeHeaderProps) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          onClick={onBack}
          className="p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      </div>
      <div className="flex gap-4">
        <Button onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Episode
        </Button>
        <Button
          variant="destructive"
          onClick={onDelete}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Episode
        </Button>
      </div>
    </div>
  );
};