import { LayoutGrid, LayoutList, Image } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ViewToggleProps {
  view: string;
  onViewChange: (view: string) => void;
}

export const ViewToggle = ({ view, onViewChange }: ViewToggleProps) => {
  return (
    <ToggleGroup type="single" value={view} onValueChange={onViewChange}>
      <ToggleGroupItem value="list" aria-label="Toggle list view">
        <LayoutList className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="cards" aria-label="Toggle card view">
        <LayoutGrid className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="icons" aria-label="Toggle icon view">
        <Image className="h-4 w-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
};