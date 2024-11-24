import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PodcastGrid } from "@/components/podcast/PodcastGrid";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { ViewToggle } from "@/components/common/ViewToggle";
import { IconGrid } from "@/components/common/IconGrid";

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
  
  // View states for each section
  const [publisherView, setPublisherView] = useState("cards");
  const [podcastView, setPodcastView] = useState("cards");
  const [episodeView, setEpisodeView] = useState("list");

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

  const renderPublisherView = () => {
    switch (publisherView) {
      case "list":
        return (
          <div className="space-y-4">
            {filteredPublishers.map((publisher) => (
              <div
                key={publisher.id}
                className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50"
                onClick={() => navigate(`/publisher/${publisher.id}`)}
              >
                <h3 className="font-semibold">{publisher.name}</h3>
                <p className="text-sm text-gray-500">{publisher.description}</p>
                <a 
                  href={publisher.website}
                  className="text-sm text-blue-500 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {publisher.website}
                </a>
              </div>
            ))}
          </div>
        );
      case "icons":
        return (
          <IconGrid
            items={filteredPublishers}
            imageKey="logo"
            titleKey="name"
            subtitleKey="description"
            onItemClick={(id) => navigate(`/publisher/${id}`)}
          />
        );
      default:
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPublishers.map((publisher) => (
              <div
                key={publisher.id}
                className="p-6 border rounded-lg cursor-pointer hover:shadow-lg transition-all"
                onClick={() => navigate(`/publisher/${publisher.id}`)}
              >
                <h3 className="text-xl font-semibold mb-2">{publisher.name}</h3>
                <p className="text-gray-500 mb-4">{publisher.description}</p>
                <a 
                  href={publisher.website}
                  className="text-blue-500 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {publisher.website}
                </a>
              </div>
            ))}
          </div>
        );
    }
  };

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
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Publishers</h2>
            <ViewToggle view={publisherView} onViewChange={setPublisherView} />
          </div>
          <div className="mb-4">
            <Input
              placeholder="Search publishers..."
              value={publisherSearch}
              onChange={(e) => setPublisherSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>
          {renderPublisherView()}
        </section>

        {/* Podcasts Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Podcasts</h2>
            <ViewToggle view={podcastView} onViewChange={setPodcastView} />
          </div>
          <div className="mb-4">
            <Input
              placeholder="Search podcasts..."
              value={podcastSearch}
              onChange={(e) => setPodcastSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>
          {podcastView === "list" ? (
            <div className="space-y-4">
              {/* Implement podcast list view */}
            </div>
          ) : podcastView === "icons" ? (
            <IconGrid
              items={[]} // Replace with filtered podcasts
              imageKey="coverImage"
              titleKey="title"
              subtitleKey="description"
              onItemClick={(id) => navigate(`/podcast/${id}`)}
            />
          ) : (
            <PodcastGrid 
              podcasts={[]} // Replace with filtered podcasts
              onPodcastClick={(id) => navigate(`/podcast/${id}`)}
            />
          )}
        </section>

        {/* Episodes Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Episodes</h2>
            <ViewToggle view={episodeView} onViewChange={setEpisodeView} />
          </div>
          <div className="mb-4">
            <Input
              placeholder="Search episodes..."
              value={episodeSearch}
              onChange={(e) => setEpisodeSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>
          {episodeView === "cards" ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Implement episode cards view */}
            </div>
          ) : episodeView === "icons" ? (
            <IconGrid
              items={[]} // Replace with filtered episodes
              imageKey="coverImage"
              titleKey="title"
              subtitleKey="description"
              onItemClick={(id) => navigate(`/episode/${id}`)}
            />
          ) : (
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
          )}
        </section>
      </div>
    </div>
  );
};

export default Index;
