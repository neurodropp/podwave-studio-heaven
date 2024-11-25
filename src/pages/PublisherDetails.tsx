import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Trash2, ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useState } from "react";
import { PublisherContactInfo } from "@/components/publisher/PublisherContactInfo";
import { PublisherContactLinks } from "@/components/publisher/PublisherContactLinks";
import { supabase } from "@/integrations/supabase/client";
import { ContactLink } from "@/types/podcast";

const DEFAULT_IMAGE = "/placeholder.svg";

const PublisherDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: publisher, isLoading: isLoadingPublisher } = useQuery({
    queryKey: ["publisher", id],
    queryFn: async () => {
      if (!id) throw new Error('Publisher ID is required');
      
      const { data, error } = await supabase
        .from('publishers')
        .select('*, contact_links')  // Added contact_links to the selection
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });

  const { data: podcasts, isLoading: isLoadingPodcasts } = useQuery({
    queryKey: ["publisher-podcasts", id],
    queryFn: async () => {
      if (!id) throw new Error('Publisher ID is required');
      
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          id,
          title,
          description,
          cover_image_url,
          episodes (count)
        `)
        .eq('publisher_id', id);
      
      if (error) throw error;
      
      return data.map((podcast: any) => ({
        id: podcast.id,
        title: podcast.title,
        description: podcast.description,
        coverImage: podcast.cover_image_url || '/placeholder.svg',
        episodeCount: podcast.episodes?.[0]?.count || 0,
        totalListens: 0,
        totalDownloads: 0,
        totalListeningTime: 0,
      }));
    },
    enabled: !!id
  });

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('publishers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Publisher has been deleted successfully!",
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete publisher. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoadingPublisher || isLoadingPodcasts) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-zinc-900"></div>
      </div>
    );
  }

  if (!publisher) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Publisher Not Found</h1>
          <p className="text-gray-600 mb-6">The publisher you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8 flex items-start gap-6">
          <div className="h-32 w-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
            <img
              src={publisher.profile_image_url || DEFAULT_IMAGE}
              alt={publisher.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = DEFAULT_IMAGE;
              }}
            />
          </div>
          <div className="flex flex-1 items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{publisher.name}</h1>
              <p className="mt-2 text-gray-600">{publisher.description}</p>
            </div>
            <div className="flex gap-4">
              <Button onClick={() => navigate(`/publisher/${id}/edit`)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Publisher
              </Button>
              <Button
                variant="destructive"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Publisher
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <PublisherContactInfo
            email={publisher.email}
            website={publisher.website}
            getIconForPlatform={(platform) => {
              const iconMap: Record<string, any> = {
                website: 'Globe',
                email: 'Mail',
                facebook: 'Facebook',
                twitter: 'Twitter',
                instagram: 'Instagram',
                linkedin: 'Linkedin',
                youtube: 'Youtube',
                github: 'Github',
              };
              return iconMap[platform] || 'Link';
            }}
          />
          <PublisherContactLinks contactLinks={publisher.contact_links as ContactLink[]} />
        </div>

        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Published Podcasts</h2>
        </div>

        {podcasts && podcasts.length > 0 ? (
          <PodcastGrid
            podcasts={podcasts}
            onPodcastClick={(id) => navigate(`/podcast/${id}`)}
          />
        ) : (
          <div className="text-center py-8 bg-white rounded-lg border">
            <p className="text-gray-600">No podcasts published yet.</p>
          </div>
        )}

        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title="Delete Publisher"
          description="Are you sure you want to delete this publisher? This action cannot be undone and will delete all associated podcasts and episodes."
        />
      </div>
    </div>
  );
};

export default PublisherDetails;