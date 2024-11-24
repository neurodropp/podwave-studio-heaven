import { Card, CardContent } from "@/components/ui/card";

interface IconGridProps {
  items: any[];
  imageKey: string;
  titleKey: string;
  subtitleKey?: string;
  onItemClick: (id: string) => void;
}

export const IconGrid = ({ items, imageKey, titleKey, subtitleKey, onItemClick }: IconGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {items.map((item) => (
        <Card
          key={item.id}
          className="cursor-pointer hover:shadow-lg transition-all"
          onClick={() => onItemClick(item.id)}
        >
          <CardContent className="p-4">
            <img
              src={item[imageKey]}
              alt={item[titleKey]}
              className="w-full aspect-square object-cover rounded-lg mb-2"
            />
            <h3 className="font-medium text-sm truncate">{item[titleKey]}</h3>
            {subtitleKey && (
              <p className="text-xs text-gray-500 truncate">{item[subtitleKey]}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};