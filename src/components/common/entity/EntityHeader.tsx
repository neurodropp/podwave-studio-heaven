
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2, Plus } from "lucide-react";

interface EntityHeaderProps {
  title: string;
  entityType: 'podcast' | 'episode' | 'publisher';
  onBack: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onAdd?: () => void;
  addLabel?: string;
  backLabel?: string;
  showActions?: boolean;
}

export const EntityHeader = ({ 
  title, 
  entityType,
  onBack, 
  onEdit, 
  onDelete,
  onAdd,
  addLabel,
  backLabel = "Back",
  showActions = true
}: EntityHeaderProps) => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          onClick={onBack}
          size="sm"
          className="p-2 h-10 w-10"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">{backLabel}</span>
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 truncate">{title}</h1>
      </div>
      
      {showActions && (
        <div className="flex gap-3">
          {onAdd && (
            <Button onClick={onAdd}>
              <Plus className="mr-2 h-4 w-4" />
              {addLabel || `Add ${entityType}`}
            </Button>
          )}
          
          {onEdit && (
            <Button onClick={onEdit} variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit {entityType}
            </Button>
          )}
          
          {onDelete && (
            <Button
              variant="destructive"
              onClick={onDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete {entityType}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
