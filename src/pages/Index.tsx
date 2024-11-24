import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PublishersSection } from "@/components/dashboard/PublishersSection";
import { PodcastsSection } from "@/components/dashboard/PodcastsSection";
import { EpisodesSection } from "@/components/dashboard/EpisodesSection";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();
  
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', session.user.id)
        .single();
      
      return profile;
    }
  });

  const getFormattedName = () => {
    if (!profile) return '';
    const firstName = profile.first_name.charAt(0).toUpperCase() + profile.first_name.slice(1);
    const lastName = profile.last_name.charAt(0).toUpperCase() + profile.last_name.slice(1);
    return `${firstName} ${lastName}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mb-8 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Hello {getFormattedName() || 'there'}!
          </h1>
          <p className="mt-1 text-lg text-gray-600">
            Welcome to your PodWave dashboard
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Your central hub for managing all your podcasting assets. Create and manage your publishers, podcasts, and episodes all in one place.
          </p>
        </div>
        <div className="flex flex-col xl:flex-row gap-4">
          <Button 
            onClick={() => navigate("/new-episode")} 
            className="bg-green-500 hover:bg-green-600 w-full xl:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Episode
          </Button>
          <Button 
            onClick={() => navigate("/new-podcast")} 
            className="bg-blue-500 hover:bg-blue-600 w-full xl:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Podcast
          </Button>
          <Button 
            onClick={() => navigate("/publisher/new")}
            className="w-full xl:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Publisher
          </Button>
        </div>
      </div>

      <div className="space-y-8 md:space-y-12">
        <PublishersSection />
        <PodcastsSection />
        <EpisodesSection />
      </div>
    </div>
  );
};

export default Index;