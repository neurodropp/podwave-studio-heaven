
import { Card, CardContent } from "@/components/ui/card";
import { Apple, Music2, Headphones, Radio, Music } from "lucide-react";

interface IconGridProps {
  items: any[];
  imageKey: string;
  titleKey: string;
  subtitleKey?: string;
  onItemClick: (item: any) => void;
}

export const IconGrid = ({ items, imageKey, titleKey, subtitleKey, onItemClick }: IconGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {items.map((item, index) => (
        <Card
          key={item.id || index}
          className="cursor-pointer hover:shadow-lg transition-all"
          onClick={() => onItemClick(item)}
        >
          <CardContent className="p-4 flex flex-col items-center justify-center">
            {typeof item[imageKey] === 'string' && (
              <img 
                src={item[imageKey]} 
                alt={item[titleKey] || 'Platform'} 
                className="h-12 w-12 object-contain"
              />
            )}
            <div className="mt-2 text-center">
              <h3 className="text-sm font-medium">{item[titleKey]}</h3>
              {subtitleKey && item[subtitleKey] && (
                <p className="text-xs text-gray-500">{item[subtitleKey]}</p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
