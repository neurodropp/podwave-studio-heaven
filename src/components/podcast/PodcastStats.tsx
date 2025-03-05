
import { Card, CardContent } from "@/components/ui/card";

interface PodcastStatsProps {
  podcast: {
    title: string;
    description: string;
    author: string;
    language: string;
    category: string;
  };
}

export const PodcastStats = ({ podcast }: PodcastStatsProps) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{podcast.category}</div>
          <div className="text-sm text-gray-500">Category</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{podcast.language}</div>
          <div className="text-sm text-gray-500">Language</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-2xl font-bold">{podcast.author}</div>
          <div className="text-sm text-gray-500">Author</div>
        </CardContent>
      </Card>
    </div>
  );
};
