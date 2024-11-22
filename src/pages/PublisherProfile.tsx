import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";

const PublisherProfile = () => {
  const { publisherId } = useParams();
  const navigate = useNavigate();

  const { data: podcasts, isLoading } = useQuery({
    queryKey: ["publisher-podcasts", publisherId],
    queryFn: async () => {
      // Mock data - replace with actual API call
      return [
        {
          id: "1",
          title: "Tech Talk Weekly",
          description: "Latest in technology and development",
          coverImage: "/placeholder.svg",
          episodeCount: 12,
          totalListens: 1500,
          totalDownloads: 800,
          totalListeningTime: 3600,
        },
        {
          id: "2",
          title: "Creative Corner",
          description: "Exploring creativity and design",
          coverImage: "/placeholder.svg",
          episodeCount: 8,
          totalListens: 800,
          totalDownloads: 400,
          totalListeningTime: 2400,
        },
      ];
    },
  });

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Publisher's Podcasts</h1>
        <p className="mt-2 text-gray-600">Discover amazing content from this creator</p>
      </div>
      
      {podcasts && (
        <PodcastGrid 
          podcasts={podcasts} 
          onPodcastClick={(id) => navigate(`/public/podcast/${id}`)} 
        />
      )}
    </div>
  );
};

export default PublisherProfile;