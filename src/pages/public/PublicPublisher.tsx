
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";

type PublisherParams = {
  publisherSlug?: string;
  id?: string;
}

const PublicPublisher = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { publisherSlug, id } = params as PublisherParams;
  const navigate = useNavigate();

  // Query publisher by slug or fallback to ID for backward compatibility
  const { data: publisher, isLoading } = useQuery({
    queryKey: ['public-publisher', publisherSlug || id],
    queryFn: async () => {
      let query = supabase.from('publishers').select(`
        *,
        podcasts (*)
      `);
      
      // Query by slug if available, otherwise use ID
      if (publisherSlug) {
        query = query.eq('slug', publisherSlug);
      } else if (id) {
        query = query.eq('id', id);
      } else {
        throw new Error('Publisher not found: No identifier provided');
      }
      
      const { data, error } = await query.single();

      if (error) throw error;
      
      // Redirect to slug URL if accessed via ID
      if (id && !publisherSlug && data.slug) {
        navigate(`/${data.slug}`, { replace: true });
      }
      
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
                <Link to={`/${publisher.slug}/${podcast.slug}`}>
                  <img 
                    src={podcast.cover_image_url || '/placeholder.svg'} 
                    alt={podcast.title}
                    className="w-full aspect-square object-cover rounded-lg mb-4"
                  />
                  <h3 className="text-xl font-medium">{podcast.title}</h3>
                  <p className="text-gray-600 mt-2 line-clamp-2">{podcast.description}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicPublisher;
