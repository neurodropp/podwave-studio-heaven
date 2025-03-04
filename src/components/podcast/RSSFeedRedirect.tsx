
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
        let podcastData;

        // Check which URL pattern we're using
        if (podcastId) {
          // Legacy URL pattern with podcastId
          const { data, error } = await supabase
            .from("podcasts")
            .select("*, episodes(*), publishers(*)")
            .eq("id", podcastId)
            .single();

          if (error) throw new Error(error.message);
          podcastData = data;
        } else if (publisherSlug && podcastSlug) {
          // New URL pattern with slugs
          const { data, error } = await supabase
            .from("podcasts")
            .select("*, episodes(*), publishers(*)")
            .eq("slug", podcastSlug)
            .eq("publishers.slug", publisherSlug)
            .single();

          if (error) throw new Error(error.message);
          podcastData = data;
        } else {
          throw new Error("Invalid URL parameters");
        }

        if (!podcastData) {
          throw new Error("Podcast not found");
        }

        // Generate the RSS feed XML
        const feedXml = generateRSSFeed(podcastData);

        // Create a blob and serve it
        const blob = new Blob([feedXml], { type: "application/xml" });
        const url = URL.createObjectURL(blob);

        // Set content type header
        document.querySelector("meta[http-equiv='Content-Type']")?.setAttribute("content", "application/xml");

        // Serve the XML content in the page
        document.documentElement.innerHTML = feedXml;
        document.title = `${podcastData.title} RSS Feed`;

        // Force the browser to download the XML instead of displaying it
        // const link = document.createElement("a");
        // link.href = url;
        // link.download = `${podcastData.title.replace(/\s+/g, "-").toLowerCase()}-feed.xml`;
        // document.body.appendChild(link);
        // link.click();
        // document.body.removeChild(link);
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
