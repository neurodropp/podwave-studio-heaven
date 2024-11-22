import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";

interface SortControlsProps {
  onSort: (field: 'listens' | 'downloads' | 'episodes' | 'listeningTime') => void;
}

export const SortControls = ({ onSort }: SortControlsProps) => {
  return (
    <div className="mb-6 flex gap-4">
      <Button
        variant="ghost"
        onClick={() => onSort('listens')}
        className="flex items-center gap-2"
      >
        Views <ArrowUpDown className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        onClick={() => onSort('downloads')}
        className="flex items-center gap-2"
      >
        Downloads <ArrowUpDown className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        onClick={() => onSort('episodes')}
        className="flex items-center gap-2"
      >
        Episodes <ArrowUpDown className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        onClick={() => onSort('listeningTime')}
        className="flex items-center gap-2"
      >
        Listening Time <ArrowUpDown className="h-4 w-4" />
      </Button>
    </div>
  );
};