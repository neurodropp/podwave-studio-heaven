
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { PublisherContactInfo } from "@/components/publisher/PublisherContactInfo";
import { PublisherContactLinks } from "@/components/publisher/PublisherContactLinks";
import { ContactLink, Podcast } from "@/types/podcast";
import { EntityLayout } from "@/components/common/entity/EntityLayout";
import { EntityHeader } from "@/components/common/entity/EntityHeader";
import { EntityLoadingState } from "@/components/common/entity/EntityLoadingState";
import { EntityErrorState } from "@/components/common/entity/EntityErrorState";
import { EntitySection, EntityGrid } from "@/components/common/entity/EntityLayout";
import { useEntityData } from "@/hooks/useEntityData";

const DEFAULT_IMAGE = "/placeholder.svg";

// Define proper interface for the publisher data structure
interface PublisherData {
  id: string;
  name: string;
  description: string;
  email?: string;
  website?: string;
  profile_image_url?: string;
  contact_links?: ContactLink[];
}

// Define proper interface for podcast data that matches Podcast type
interface PodcastData {
  id: string;
  title: string;
  description: string;
  coverImage: string; // Make this required to match Podcast type
  cover_image_url?: string;
  episodes?: { count: number }[];
  episodeCount?: number;
  totalListens: number; // Make required fields
  totalDownloads: number;
  totalListeningTime: number;
}

const PublisherDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: publisher, isLoading: isLoadingPublisher, error: publisherError } = useEntityData<PublisherData>({
    table: 'publishers',
    idParam: id,
    additionalSelect: 'contact_links'
  });

  const { data: podcasts, isLoading: isLoadingPodcasts } = useEntityData<PodcastData[]>({
    table: 'podcasts',
    additionalCondition: (query) => query
      .select(`
        id,
        title,
        description,
        cover_image_url,
        episodes (count)
      `)
      .eq('publisher_id', id),
    transformResponse: (data) => data.map((podcast: any) => ({
      id: podcast.id,
      title: podcast.title,
      description: podcast.description,
      coverImage: podcast.cover_image_url || '/placeholder.svg', // Ensure this is always set
      episodeCount: podcast.episodes?.[0]?.count || 0,
      totalListens: 0,
      totalDownloads: 0,
      totalListeningTime: 0,
    }))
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
    return <EntityLoadingState message="Loading publisher details..." />;
  }

  if (publisherError || !publisher) {
    return (
      <EntityErrorState 
        title="Publisher Not Found"
        message="The publisher you're looking for doesn't exist."
      />
    );
  }

  return (
    <EntityLayout>
      <EntityHeader
        title={publisher.name}
        entityType="publisher"
        onBack={() => navigate("/dashboard")}
        onEdit={() => navigate(`/publisher/${id}/edit`)}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />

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
        <div>
          <p className="text-gray-600">{publisher.description}</p>
        </div>
      </div>

      <EntityGrid columns={2}>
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
      </EntityGrid>

      <EntitySection title="Published Podcasts">
        {podcasts && podcasts.length > 0 ? (
          <PodcastGrid
            podcasts={podcasts as unknown as Podcast[]}
            onPodcastClick={(id) => navigate(`/podcast/${id}`)}
          />
        ) : (
          <div className="text-center py-8 bg-white rounded-lg border">
            <p className="text-gray-600">No podcasts published yet.</p>
          </div>
        )}
      </EntitySection>

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Publisher"
        description="Are you sure you want to delete this publisher? This action cannot be undone and will delete all associated podcasts and episodes."
      />
    </EntityLayout>
  );
};

export default PublisherDetails;
