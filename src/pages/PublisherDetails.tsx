import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Globe, Mail, Facebook, Twitter, Instagram, Linkedin, Youtube, Github, Link } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { Trash2 } from "lucide-react";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { useState } from "react";

const PublisherDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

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
      };
    },
  });

  const { data: podcasts, isLoading: isLoadingPodcasts } = useQuery({
    queryKey: ["publisher-podcasts", id],
    queryFn: async () => {
      // Mock data - replace with actual API call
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

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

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
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900">Contact</h3>
              <div className="mt-4 space-y-3">
                <a
                  href={`mailto:${publisher?.email}`}
                  className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                  <Mail className="h-4 w-4" />
                  {publisher?.email}
                </a>
                <a
                  href={publisher?.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                  <Globe className="h-4 w-4" />
                  {publisher?.website}
                </a>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900">Social Media</h3>
              <div className="mt-4 space-y-3">
                {publisher?.contactLinks?.map((link) => {
                  const IconComponent = getIconForPlatform(link.type);
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      <IconComponent className="h-4 w-4" />
                      {link.url}
                    </a>
                  );
                })}
              </div>
            </CardContent>
          </Card>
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
