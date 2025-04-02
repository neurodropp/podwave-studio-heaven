
import { Button } from "@/components/ui/button";
import { Edit, ArrowLeft, Trash2 } from "lucide-react";
import styles from "./EpisodeHeader.module.css";

interface EpisodeHeaderProps {
  title: string;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const EpisodeHeader = ({ title, onBack, onEdit, onDelete }: EpisodeHeaderProps) => {
  return (
    <div className={styles.headerContainer}>
      <div className={styles.titleGroup}>
        <Button 
          variant="ghost" 
          onClick={onBack}
          className="p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className={styles.title}>{title}</h1>
      </div>
      <div className={styles.actionGroup}>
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
