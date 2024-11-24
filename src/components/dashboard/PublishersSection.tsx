import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Publisher {
  id: string;
  name: string;
  description: string;
  website: string;
}

export const PublishersSection = () => {
  const navigate = useNavigate();
  const [publisherSearch, setPublisherSearch] = useState("");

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

  const filteredPublishers = publishers.filter(publisher =>
    publisher.name.toLowerCase().includes(publisherSearch.toLowerCase()) ||
    publisher.description.toLowerCase().includes(publisherSearch.toLowerCase())
  );

  if (isLoading) {
    return <div>Loading publishers...</div>;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Publishers</h2>
      </div>
      <div className="mb-4">
        <Input
          placeholder="Search publishers..."
          value={publisherSearch}
          onChange={(e) => setPublisherSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredPublishers.map((publisher) => (
          <div
            key={publisher.id}
            className="p-6 border rounded-lg cursor-pointer hover:shadow-lg transition-all"
            onClick={() => navigate(`/publisher/${publisher.id}`)}
          >
            <h3 className="text-xl font-semibold mb-2">{publisher.name}</h3>
            <p className="text-gray-500 mb-4">{publisher.description}</p>
            {publisher.website && (
              <a 
                href={publisher.website}
                className="text-blue-500 hover:underline"
                onClick={(e) => e.stopPropagation()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {publisher.website}
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};