import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface PodcastSearchProps {
  podcastSearch: string;
  setPodcastSearch: (value: string) => void;
  showSearch: boolean;
  setShowSearch: (value: boolean) => void;
}

export const PodcastSearch = ({
  podcastSearch,
  setPodcastSearch,
  showSearch,
  setShowSearch
}: PodcastSearchProps) => {
  return (
    <div className="flex items-center gap-2">
      <div className={cn(
        "transition-all duration-200 overflow-hidden",
        showSearch ? "w-64" : "w-0"
      )}>
        <Input
          placeholder="Search podcasts..."
          value={podcastSearch}
          onChange={(e) => setPodcastSearch(e.target.value)}
          className="w-full"
        />
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setShowSearch(!showSearch)}
        className="shrink-0"
      >
        <Search className="h-4 w-4" />
      </Button>
    </div>
  );
};