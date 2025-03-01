
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { UserAccountForm } from "@/components/user/UserAccountForm";
import { ArrowLeft } from "lucide-react";
import { CleanDatabase } from "@/components/database/CleanDatabase";
import { seedDatabase } from "@/utils/seedDatabase";
import { 
  Slider, 
  SliderTrack, 
  SliderRange, 
  SliderThumb 
} from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

const UserAccount = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [publisherCount, setPublisherCount] = useState(2);
  const [podcastsPerPublisher, setPodcastsPerPublisher] = useState(2);
  const [episodesPerPodcast, setEpisodesPerPodcast] = useState(6);

  const handleSave = async (data: any) => {
    // TODO: Implement save functionality
    toast({
      title: "Success",
      description: "Your account information has been updated.",
    });
    setIsEditing(false);
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase({
        publisherCount,
        podcastsPerPublisher,
        episodesPerPodcast
      });
      toast({
        title: "Success",
        description: "Database seeded successfully with random data",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to seed database",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-8 animate-fade-up">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          className="gap-2"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground">
          Manage your account information and preferences
        </p>
      </div>

      <Card className="p-6">
        <UserAccountForm
          isEditing={isEditing}
          onSave={handleSave}
          onEdit={() => setIsEditing(true)}
          onCancel={() => setIsEditing(false)}
        />
      </Card>

      <Card className="p-6">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-red-600">Advanced Settings</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Seed Database</h3>
              <div className="space-y-6 mb-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="publisher-count">Publishers: {publisherCount}</Label>
                  </div>
                  <Slider 
                    id="publisher-count"
                    defaultValue={[2]} 
                    max={5} 
                    min={1} 
                    step={1} 
                    value={[publisherCount]}
                    onValueChange={(vals) => setPublisherCount(vals[0])}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="podcasts-per-publisher">Podcasts per Publisher: {podcastsPerPublisher}</Label>
                  </div>
                  <Slider 
                    id="podcasts-per-publisher"
                    defaultValue={[2]} 
                    max={5} 
                    min={1} 
                    step={1}
                    value={[podcastsPerPublisher]}
                    onValueChange={(vals) => setPodcastsPerPublisher(vals[0])}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="episodes-per-podcast">Episodes per Podcast: {episodesPerPodcast}</Label>
                  </div>
                  <Slider 
                    id="episodes-per-podcast"
                    defaultValue={[6]} 
                    max={10} 
                    min={2} 
                    step={1}
                    value={[episodesPerPodcast]}
                    onValueChange={(vals) => setEpisodesPerPodcast(vals[0])}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  onClick={handleSeedDatabase} 
                  disabled={isSeeding}
                >
                  {isSeeding ? "Seeding..." : "Seed Database"}
                </Button>
                <p className="text-sm text-gray-500">
                  Will generate {publisherCount} publishers with {podcastsPerPublisher} podcasts each 
                  and {episodesPerPodcast} episodes per podcast.
                </p>
              </div>
            </div>
            <CleanDatabase />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default UserAccount;
