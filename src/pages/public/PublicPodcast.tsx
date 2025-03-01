
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { filterPublishedEpisodes } from "@/utils/dateFilters";
import { getSessionId } from "@/utils/analyticsUtils";
import { useToast } from "@/hooks/use-toast";

// Define a more complete episode type that includes all required properties
interface CompleteEpisode {
  id: string;
  title: string;
  description: string;
  audio_url: string;
  publish_date: string;
  duration: number;
  // Add other properties as needed
}

const PublicPodcast = () => {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: podcast, isLoading } = useQuery({
    queryKey: ['public-podcast', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const handlePlaybackStart = async (episodeId: string) => {
    try {
      // Get anonymous session ID from localStorage
      const sessionId = getSessionId();
      
      // Create a new playback session
      const { error } = await supabase
        .from('playback_sessions')
        .insert({
          episode_id: episodeId,
          session_id: sessionId,
          progress_points: [],
        });
      
      if (error) {
        console.error("Error tracking playback start:", error);
      }
    } catch (err) {
      console.error("Failed to track playback start:", err);
    }
  };

  const handlePlaybackProgress = async (episodeId: string, position: number, duration: number) => {
    try {
      const sessionId = getSessionId();
      
      // Get the latest session for this episode and session ID
      const { data, error } = await supabase
        .from('playback_sessions')
        .select('id, progress_points')
        .eq('episode_id', episodeId)
        .eq('session_id', sessionId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1);
      
      if (error) {
        console.error("Error retrieving playback session:", error);
        return;
      }
      
      if (data && data.length > 0) {
        const sessionId = data[0].id;
        const existingPoints = data[0].progress_points || [];
        
        // Add new progress point
        const newPoint = {
          position: position,
          timestamp: new Date().toISOString()
        };
        
        const updatedPoints = [...existingPoints, newPoint];
        
        // Update the session with the new progress point and last position
        await supabase
          .from('playback_sessions')
          .update({
            progress_points: updatedPoints,
            last_position: position,
            duration: Math.max(position, 0) // Ensure we record at least some duration
          })
          .eq('id', sessionId);
      }
    } catch (err) {
      console.error("Failed to track playback progress:", err);
    }
  };

  const handlePlaybackEnd = async (episodeId: string, position: number, duration: number) => {
    try {
      const sessionId = getSessionId();
      
      // Find the open session
      const { data, error } = await supabase
        .from('playback_sessions')
        .select('id')
        .eq('episode_id', episodeId)
        .eq('session_id', sessionId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1);
      
      if (error) {
        console.error("Error retrieving session for end:", error);
        return;
      }
      
      if (data && data.length > 0) {
        // Calculate completion percentage
        const completionPercentage = duration > 0 ? (position / duration) * 100 : 0;
        
        // Mark session as ended
        await supabase
          .from('playback_sessions')
          .update({
            ended_at: new Date().toISOString(),
            last_position: position,
            duration: Math.max(position, 0),
            completion_percentage: completionPercentage
          })
          .eq('id', data[0].id);
      }
    } catch (err) {
      console.error("Failed to track playback end:", err);
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div>Loading...</div>
      </PublicLayout>
    );
  }

  if (!podcast) {
    return (
      <PublicLayout>
        <div>Podcast not found</div>
      </PublicLayout>
    );
  }

  // Filter episodes to only show those with publish dates in the past
  // Add type assertion to ensure the episodes have the expected shape
  const publishedEpisodes = filterPublishedEpisodes<CompleteEpisode>(podcast.episodes);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <img 
            src={podcast.cover_image_url || '/placeholder.svg'} 
            alt={podcast.title}
            className="w-48 h-48 object-cover rounded-lg shadow-md"
          />
          <h1 className="text-3xl font-bold mt-4">{podcast.title}</h1>
          <p className="text-gray-600 mt-2">{podcast.description}</p>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Episodes</h2>
          {publishedEpisodes.map((episode) => (
            <div key={episode.id} className="border rounded-lg p-4">
              <h3 className="text-xl font-medium mb-2">{episode.title}</h3>
              <p className="text-gray-600 mb-4">{episode.description}</p>
              <AudioPlayer 
                audioUrl={episode.audio_url} 
                episodeId={episode.id}
                onPlaybackStart={() => handlePlaybackStart(episode.id)}
                onPlaybackProgress={(position, duration) => 
                  handlePlaybackProgress(episode.id, position, duration)
                }
                onPlaybackEnd={(position, duration) => 
                  handlePlaybackEnd(episode.id, position, duration)
                }
              />
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicPodcast;
