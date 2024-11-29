import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { EpisodeCoverArt } from "./EpisodeCoverArt";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface EpisodeDetailsProps {
  episodeId: string;
}

export function EpisodeDetails({ episodeId }: EpisodeDetailsProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const form = useForm();

  const { data: episode, isLoading } = useQuery({
    queryKey: ["episode", episodeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('episodes')
        .select(`
          *,
          podcasts (
            cover_image_url
          )
        `)
        .eq('id', episodeId)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('episodes')
        .delete()
        .eq('id', episodeId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Episode deleted successfully",
      });

      navigate(`/podcast/${episode?.podcast_id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete episode",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!episode) {
    return <div>Episode not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/podcast/${episode.podcast_id}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Podcast
        </Button>

        <div className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">{episode.title}</h1>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/episode/${episodeId}/edit`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Episode</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this episode? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="rounded-lg border bg-card p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold">Cover Art</h2>
              <p className="text-sm text-gray-500">
                Upload or change the episode cover art
              </p>
            </div>
            <EpisodeCoverArt form={form} podcastId={episode.podcast_id} />
          </div>

          <div className="rounded-lg border bg-card p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold">Episode Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Description</h3>
                <p className="text-gray-600">{episode.description}</p>
              </div>
              <div>
                <h3 className="font-medium">Duration</h3>
                <p className="text-gray-600">
                  {Math.floor(episode.duration / 60)}:{(episode.duration % 60)
                    .toString()
                    .padStart(2, '0')}
                </p>
              </div>
              <div>
                <h3 className="font-medium">File Size</h3>
                <p className="text-gray-600">
                  {episode.file_size ? formatBytes(episode.file_size) : "N/A"}
                </p>
              </div>
              <div>
                <h3 className="font-medium">Episode Number</h3>
                <p className="text-gray-600">{episode.episode_number}</p>
              </div>
              {episode.season_number && (
                <div>
                  <h3 className="font-medium">Season Number</h3>
                  <p className="text-gray-600">{episode.season_number}</p>
                </div>
              )}
              <div>
                <h3 className="font-medium">Type</h3>
                <p className="text-gray-600">{episode.type}</p>
              </div>
              <div>
                <h3 className="font-medium">Publish Date</h3>
                <p className="text-gray-600">
                  {new Date(episode.publish_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
