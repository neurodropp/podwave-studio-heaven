import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Edit } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import * as Icons from "lucide-react";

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
    const iconMap: Record<string, any> = {
      website: Icons.Globe,
      email: Icons.Mail,
      facebook: Icons.Facebook,
      twitter: Icons.Twitter,
      instagram: Icons.Instagram,
      linkedin: Icons.Linkedin,
      youtube: Icons.Youtube,
      github: Icons.Github,
    };
    const Icon = iconMap[platform] || Icons.Link;
    return Icon;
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
          <Button onClick={() => navigate(`/publisher/${id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Publisher
          </Button>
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
                  <Icons.Mail className="h-4 w-4" />
                  {publisher?.email}
                </a>
                <a
                  href={publisher?.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                  <Icons.Globe className="h-4 w-4" />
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
                  const Icon = getIconForPlatform(link.type);
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      <Icon className="h-4 w-4" />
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
      </div>
    </div>
  );
};

export default PublisherDetails;