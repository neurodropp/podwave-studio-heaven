import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EpisodeList } from "@/components/podcast/EpisodeList";
import { formatListeningTime } from "@/lib/utils";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const PublicPodcast = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<'title' | 'publishDate' | 'episodeNumber' | 'duration' | 'listens' | 'downloads' | 'listeningTime'>('listens');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { data: podcast, isLoading } = useQuery({
    queryKey: ["public-podcast", id],
    queryFn: async () => {
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!id || !uuidRegex.test(id)) {
        throw new Error('Invalid podcast ID format');
      }

      const { data, error } = await supabase
        .from('podcasts')
        .select(`
          *,
          episodes (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Podcast not found');

      return {
        id: data.id,
        title: data.title,
        description: data.description,
        coverImage: data.cover_image_url || '/placeholder.svg',
        author: data.author,
        episodes: data.episodes?.map((episode: any) => ({
          id: episode.id,
          title: episode.title,
          episodeNumber: episode.episode_number,
          duration: episode.duration,
          listens: 0,
          downloads: 0,
          listeningTime: episode.duration,
          publishDate: episode.publish_date,
        })) || [],
      };
    },
    retry: false,
  });

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!podcast) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Podcast Not Found</h1>
          <p className="text-gray-600 mb-6">The podcast you're looking for doesn't exist or the ID format is invalid.</p>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8 grid gap-8 md:grid-cols-[300px_1fr]">
        <div>
          <img
            src={podcast.coverImage}
            alt={podcast.title}
            className="aspect-square w-full rounded-lg object-cover shadow-lg"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{podcast.title}</h1>
          <p className="mt-2 text-gray-600">By {podcast.author}</p>
          <p className="mt-4 text-gray-700">{podcast.description}</p>
        </div>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Episodes</CardTitle>
        </CardHeader>
        <CardContent>
          <EpisodeList
            episodes={podcast.episodes}
            podcastId={id || ''}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default PublicPodcast;