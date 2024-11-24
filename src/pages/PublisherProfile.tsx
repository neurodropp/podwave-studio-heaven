import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PublisherProfile = () => {
  const { publisherId } = useParams();

  const { data: publisher, isLoading } = useQuery({
    queryKey: ["publisher", publisherId],
    queryFn: async () => {
      if (!publisherId) throw new Error("Publisher ID is required");
      
      const { data, error } = await supabase
        .from('publishers')
        .select('*')
        .eq('id', publisherId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!publisherId,
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!publisher) {
    return <div>Publisher not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{publisher.name}</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 mb-4">{publisher.description}</p>
          {publisher.website && (
            <a 
              href={publisher.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Visit Website
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublisherProfile;