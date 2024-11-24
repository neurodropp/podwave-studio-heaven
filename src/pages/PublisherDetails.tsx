import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Globe, Mail, Facebook, Twitter, Instagram, Linkedin, Youtube, Github, Link } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { Trash2 } from "lucide-react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useState } from "react";
import { PublisherAnalyticsChart } from "@/components/publisher/PublisherAnalyticsChart";
import { PublisherContactInfo } from "@/components/publisher/PublisherContactInfo";

const PublisherDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: publisher, isLoading: isLoadingPublisher } = useQuery({
    queryKey: ["publisher", id],
    queryFn: async () => {
      // Mock data - replace with actual API call
      return {
        id,
        name: "Tech Media Group",
        description: "Leading tech podcast publisher",
        website: "https://techmedia.com",
        email: "contact@techmedia.com",
        logo: "/placeholder.svg",
        contactLinks: [
          { id: "1", type: "twitter", url: "https://twitter.com/techmedia" },
          { id: "2", type: "linkedin", url: "https://linkedin.com/company/techmedia" },
        ],
        analytics: {
          views: [
            { date: "2024-01", value: 1500 },
            { date: "2024-02", value: 2500 },
            { date: "2024-03", value: 3500 },
          ],
          downloads: [
            { date: "2024-01", value: 800 },
            { date: "2024-02", value: 1200 },
            { date: "2024-03", value: 1800 },
          ],
          listeningTime: [
            { date: "2024-01", value: 25000 },
            { date: "2024-02", value: 35000 },
            { date: "2024-03", value: 45000 },
          ],
        },
      };
    },
  });

  const { data: podcasts, isLoading: isLoadingPodcasts } = useQuery({
    queryKey: ["publisher-podcasts", id],
    queryFn: async () => {
      return [
        {
          id: "1",
          title: "Tech Talk Weekly",
          description: "Latest in technology",
          coverImage: "/placeholder.svg",
          episodeCount: 12,
          totalListens: 1500,
          totalDownloads: 800,
          totalListeningTime: 3600,
        },
        {
          id: "2",
          title: "Dev Discussions",
          description: "Developer focused podcast",
          coverImage: "/placeholder.svg",
          episodeCount: 8,
          totalListens: 1200,
          totalDownloads: 600,
          totalListeningTime: 2400,
        },
      ];
    },
  });

  const getIconForPlatform = (platform: string) => {
    const iconMap: Record<string, typeof Link> = {
      website: Globe,
      email: Mail,
      facebook: Facebook,
      twitter: Twitter,
      instagram: Instagram,
      linkedin: Linkedin,
      youtube: Youtube,
      github: Github,
    };
    return iconMap[platform] || Link;
  };

  const handleDelete = async () => {
    try {
      // Here you would typically make an API call to delete the publisher
      console.log("Deleting publisher:", id);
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
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{publisher?.name}</h1>
            <p className="mt-2 text-gray-600">{publisher?.description}</p>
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

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <PublisherContactInfo
            email={publisher?.email}
            website={publisher?.website}
            contactLinks={publisher?.contactLinks}
            getIconForPlatform={getIconForPlatform}
          />
        </div>

        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Published Podcasts</h2>
        </div>

        {podcasts && (
          <PodcastGrid
            podcasts={podcasts}
            onPodcastClick={(id) => navigate(`/podcast/${id}`)}
          />
        )}

        <div className="mt-8">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Analytics Overview</h2>
          {publisher?.analytics && (
            <PublisherAnalyticsChart data={publisher.analytics} />
          )}
        </div>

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