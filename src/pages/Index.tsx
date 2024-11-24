import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { EpisodeList } from "@/components/podcast/EpisodeList";

interface Publisher {
  id: string;
  name: string;
  description: string;
  website: string;
}

const Index = () => {
  const navigate = useNavigate();
  const [publisherSearch, setPublisherSearch] = useState("");
  const [podcastSearch, setPodcastSearch] = useState("");
  const [episodeSearch, setEpisodeSearch] = useState("");
  const [sortField, setSortField] = useState<'listens'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Temporary mock data - replace with actual data fetching
  const [publishers] = useState<Publisher[]>([
    {
      id: "1",
      name: "Tech Publisher",
      description: "Technology focused content",
      website: "https://tech-publisher.com",
    },
    {
      id: "2",
      name: "Creative Media",
      description: "Creative content and stories",
      website: "https://creative-media.com",
    },
  ]);

  // Filter functions
  const filteredPublishers = publishers.filter(publisher =>
    publisher.name.toLowerCase().includes(publisherSearch.toLowerCase()) ||
    publisher.description.toLowerCase().includes(publisherSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your content
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => navigate("/new-episode")} className="bg-green-500 hover:bg-green-600">
            <Plus className="mr-2 h-4 w-4" />
            New Episode
          </Button>
          <Button onClick={() => navigate("/new-podcast")} className="bg-blue-500 hover:bg-blue-600">
            <Plus className="mr-2 h-4 w-4" />
            New Podcast
          </Button>
          <Button onClick={() => navigate("/publisher/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New Publisher
          </Button>
        </div>
      </div>

      <div className="space-y-12">
        {/* Publishers Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Publishers</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Input
                placeholder="Search publishers..."
                value={publisherSearch}
                onChange={(e) => setPublisherSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPublishers.map((publisher) => (
                <Card
                  key={publisher.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => navigate(`/publisher/${publisher.id}`)}
                >
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{publisher.name}</h3>
                    <p className="text-sm text-gray-500 mb-4">{publisher.description}</p>
                    <a 
                      href={publisher.website}
                      className="text-sm text-blue-500 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {publisher.website}
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Podcasts Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Podcasts</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Input
                placeholder="Search podcasts..."
                value={podcastSearch}
                onChange={(e) => setPodcastSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <PodcastGrid 
              podcasts={[]} // Replace with filtered podcasts
              onPodcastClick={(id) => navigate(`/podcast/${id}`)}
            />
          </div>
        </section>

        {/* Episodes Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Episodes</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Input
                placeholder="Search episodes..."
                value={episodeSearch}
                onChange={(e) => setEpisodeSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <EpisodeList
              episodes={[]} // Replace with filtered episodes
              podcastId=""
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={(field) => {
                if (field === sortField) {
                  setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                } else {
                  setSortField('listens');
                  setSortDirection('desc');
                }
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;