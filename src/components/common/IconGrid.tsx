import { Card, CardContent } from "@/components/ui/card";
import { Apple, Spotify, Headphones, Radio, Music } from "lucide-react";

interface IconGridProps {
  items: any[];
  imageKey: string;
  titleKey: string;
  subtitleKey?: string;
  onItemClick: (id: string) => void;
}

const iconMap: { [key: string]: React.ComponentType } = {
  'apple': Apple,
  'spotify': Spotify,
  'google': Headphones,
  'other': Radio,
  'default': Music
};

export const IconGrid = ({ items, imageKey, titleKey, subtitleKey, onItemClick }: IconGridProps) => {
  const getIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName.toLowerCase()] || iconMap.default;
    return <IconComponent className="w-8 h-8" />;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {items.map((item) => (
        <Card
          key={item.id}
          className="cursor-pointer hover:shadow-lg transition-all"
          onClick={() => onItemClick(item.id)}
        >
          <CardContent className="p-4 flex items-center justify-center">
            <div className="text-gray-600 hover:text-gray-900 transition-colors">
              {getIcon(item[imageKey])}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};