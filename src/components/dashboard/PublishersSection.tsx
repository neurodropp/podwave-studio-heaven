import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PublishersSection = () => {
  const navigate = useNavigate();

  const { data: publishers = [], isLoading } = useQuery({
    queryKey: ['publishers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('publishers')
        .select('*');
      
      if (error) throw error;
      return data || [];
    }
  });

  if (isLoading) {
    return <div>Loading publishers...</div>;
  }

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-semibold mb-4">Publishers</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {publishers.map((publisher) => (
          <Card
            key={publisher.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate(`/public/publisher/${publisher.id}`)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <img
                    src={publisher.logo_url || '/placeholder.svg'}
                    alt={publisher.name}
                    className="w-16 h-16 object-cover rounded-lg"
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