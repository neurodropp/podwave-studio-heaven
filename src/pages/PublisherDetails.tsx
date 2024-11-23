import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Edit } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";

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
        logo: "/placeholder.svg"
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
          <Button 
            onClick={() => navigate(`/publisher/${id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit Publisher
          </Button>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900">Contact</h3>
              <a href={`mailto:${publisher?.email}`} className="text-blue-600 hover:underline">
                {publisher?.email}
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900">Website</h3>
              <a href={publisher?.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {publisher?.website}
              </a>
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