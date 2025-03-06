
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { generateRSSFeed } from "@/utils/rssGenerator";

export function RSSFeedRedirect() {
  const { podcastId, publisherSlug, podcastSlug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPodcastAndGenerateFeed() {
      try {
        console.log("Fetching podcast data for RSS feed with params:", { podcastId, publisherSlug, podcastSlug });
        let podcastData;

        // Check which URL pattern we're using
        if (podcastId) {
          // Legacy URL pattern with podcastId
          console.log("Using legacy podcastId path:", podcastId);
          const { data, error } = await supabase
            .from("podcasts")
            .select(`
              *,
              episodes(*),
              publisher:publishers(*)
            `)
            .eq("id", podcastId)
            .single();

          if (error) throw new Error(error.message);
          podcastData = data;
        } else if (publisherSlug && podcastSlug) {
          // New URL pattern with slugs
          console.log("Using slug-based path:", { publisherSlug, podcastSlug });
          const { data, error } = await supabase
            .from("podcasts")
            .select(`
              *,
              episodes(*),
              publisher:publishers(*)
            `)
            .eq("slug", podcastSlug)
            .eq("publisher.slug", publisherSlug)
            .single();

          if (error) {
            console.error("Error fetching podcast with slugs:", error);
            throw new Error(error.message);
          }
          podcastData = data;
        } else {
          throw new Error("Invalid URL parameters");
        }

        if (!podcastData) {
          throw new Error("Podcast not found");
        }

        console.log("Successfully fetched podcast data for RSS:", {
          title: podcastData.title,
          episodesCount: podcastData.episodes?.length || 0,
          publisherSlug: podcastData.publisher?.slug,
          podcastSlug: podcastData.slug
        });

        // Add slug information to the podcast data
        podcastData.publisherSlug = podcastData.publisher?.slug;
        podcastData.podcastSlug = podcastData.slug;

        // Generate the RSS feed XML
        const feedXml = generateRSSFeed(podcastData);

        // Set content type header
        document.querySelector("meta[http-equiv='Content-Type']")?.setAttribute("content", "application/xml");

        // Serve the XML content in the page
        document.documentElement.innerHTML = feedXml;
        document.title = `${podcastData.title} RSS Feed`;
      } catch (err: any) {
        console.error("Error generating feed:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPodcastAndGenerateFeed();
  }, [podcastId, publisherSlug, podcastSlug]);

  if (loading) {
    return <div>Loading RSS feed...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return <div>Your RSS feed is being generated...</div>;
}
