import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";

const PublicPublisher = () => {
  const { id } = useParams();

  const { data: publisher, isLoading } = useQuery({
    queryKey: ['public-publisher', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('publishers')
        .select(`
          *,
          podcasts (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div>Loading...</div>
      </PublicLayout>
    );
  }

  if (!publisher) {
    return (
      <PublicLayout>
        <div>Publisher not found</div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <img 
            src={publisher.logo_url || '/placeholder.svg'} 
            alt={publisher.name}
            className="w-32 h-32 object-cover rounded-full shadow-md"
          />
          <h1 className="text-3xl font-bold mt-4">{publisher.name}</h1>
          <p className="text-gray-600 mt-2">{publisher.description}</p>
          
          {publisher.website && (
            <a 
              href={publisher.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline mt-2 inline-block"
            >
              Visit Website
            </a>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Podcasts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publisher.podcasts?.map((podcast) => (
              <div key={podcast.id} className="border rounded-lg p-4">
                <img 
                  src={podcast.cover_image_url || '/placeholder.svg'} 
                  alt={podcast.title}
                  className="w-full aspect-square object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-medium">{podcast.title}</h3>
                <p className="text-gray-600 mt-2 line-clamp-2">{podcast.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicPublisher;