
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b";

export const PublishersSection = () => {
  const navigate = useNavigate();
  const [publisherSearch, setPublisherSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const {
    data: publishers = [],
    isLoading
  } = useQuery({
    queryKey: ['publishers'],
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from('publishers').select('*');
      if (error) throw error;
      return data || [];
    }
  });

  const filteredPublishers = publishers.filter(publisher => 
    publisher.name.toLowerCase().includes(publisherSearch.toLowerCase()) || 
    publisher.description?.toLowerCase().includes(publisherSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading publishers...</div>;
  }

  return (
    <section className="mb-8 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold">Publishers</h2>
          <div className="flex items-center gap-2">
            <div className={cn(
              "transition-all duration-200 overflow-hidden",
              showSearch ? "w-64" : "w-0"
            )}>
              <Input
                placeholder="Search publishers..."
                value={publisherSearch}
                onChange={e => setPublisherSearch(e.target.value)}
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
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPublishers.map(publisher => (
          <Card 
            key={publisher.id} 
            className="cursor-pointer hover:shadow-lg transition-shadow" 
            onClick={() => navigate(`/publisher/${publisher.id}`)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <img 
                    src={publisher.profile_image_url || FALLBACK_IMAGE} 
                    alt={publisher.name} 
                    className="w-16 h-16 object-cover rounded-lg" 
                    onError={e => {
                      const target = e.target as HTMLImageElement;
                      target.src = FALLBACK_IMAGE;
                    }}
                  />
                </div>
                <div className="flex-grow min-w-0">
                  <h3 className="font-semibold text-base truncate">{publisher.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{publisher.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
