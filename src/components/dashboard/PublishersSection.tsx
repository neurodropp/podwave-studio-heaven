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
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {publishers.map((publisher) => (
          <Card
            key={publisher.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate(`/publisher/${publisher.id}`)}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                {publisher.logo_url && (
                  <img
                    src={publisher.logo_url}
                    alt={publisher.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-semibold">{publisher.name}</h3>
                  <p className="text-sm text-gray-500">{publisher.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};