
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PublishersSection } from "@/components/dashboard/PublishersSection";
import { PodcastsSection } from "@/components/dashboard/PodcastsSection";
import { EpisodesSection } from "@/components/dashboard/EpisodesSection";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PodWaveLogo } from "@/components/common/PodWaveLogo";

const Index = () => {
  const navigate = useNavigate();
  const {
    data: profile
  } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const {
        data: {
          session
        }
      } = await supabase.auth.getSession();
      if (!session?.user) return null;
      const {
        data: profile,
        error
      } = await supabase.from('profiles').select('first_name').eq('id', session.user.id).maybeSingle();
      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }
      return profile;
    }
  });

  // Get first publisher slug for new episode functionality
  const {
    data: publisherData
  } = useQuery({
    queryKey: ['first-publisher'],
    queryFn: async () => {
      const {
        data: {
          session
        }
      } = await supabase.auth.getSession();
      if (!session?.user) return null;
      const {
        data,
        error
      } = await supabase.from('publishers').select('slug').eq('user_id', session.user.id).order('created_at', {
        ascending: false
      }).limit(1).single();
      if (error || !data) return null;
      return data;
    }
  });
  
  const getFormattedName = () => {
    if (!profile?.first_name) return '';
    return profile.first_name.charAt(0).toUpperCase() + profile.first_name.slice(1);
  };

  // Use publisher slug for new episode if available
  const getNewEpisodeUrl = () => {
    if (publisherData?.slug) {
      return `/dashboard/${publisherData.slug}/new-podcast/new-episode`;
    }
    return "/new-episode";
  };
  
  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 backend-card p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-6 items-start mb-6">
            <PodWaveLogo className="w-16 h-16 md:w-20 md:h-20" />
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                Hello {getFormattedName() || 'there'}!
              </h1>
              <h2 className="text-lg md:text-xl lg:text-2xl font-medium text-foreground">
                Welcome to your PodWave dashboard
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your central hub for managing all your podcasting assets. Create and manage your publishers, podcasts, and episodes all in one place.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 flex-wrap md:flex-nowrap">
            <Button onClick={() => navigate(getNewEpisodeUrl())} variant="accent" className="flex-1">
              <Plus className="mr-2 h-4 w-4" />
              New Episode
            </Button>
            <Button onClick={() => navigate("/new-podcast")} className="flex-1">
              <Plus className="mr-2 h-4 w-4" />
              New Podcast
            </Button>
            <Button onClick={() => navigate("/publisher/new")} variant="outline" className="flex-1">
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
    </div>
  );
};

export default Index;
