
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generateRSSFeed } from "@/utils/rssGenerator";
import hljs from 'highlight.js/lib/core';
import xml from 'highlight.js/lib/languages/xml';
import 'highlight.js/styles/atom-one-dark.css';

// Register the XML language with highlight.js
hljs.registerLanguage('xml', xml);

export const RSSFeedRedirect = () => {
  const { podcastId } = useParams<{ podcastId: string }>();
  const { toast } = useToast();
  
  useEffect(() => {
    const generateAndDisplayRSS = async () => {
      if (!podcastId) {
        toast({
          title: "Error",
          description: "No podcast ID provided",
          variant: "destructive",
        });
        return;
      }

      try {
        // Fetch podcast data
        const { data: podcast, error: podcastError } = await supabase
          .from('podcasts')
          .select(`
            *,
            episodes (*),
            publishers!inner (name, email)
          `)
          .eq('id', podcastId)
          .single();

        if (podcastError || !podcast) {
          throw new Error(podcastError?.message || 'Podcast not found');
        }

        // Get the publisher info for owner details
        const publisherName = podcast.publishers?.name;
        const publisherEmail = podcast.publishers?.email;

        // Generate RSS XML
        const rssXml = generateRSSFeed({
          id: podcast.id,
          title: podcast.title,
          description: podcast.description,
          subtitle: podcast.short_description,
          author: podcast.author,
          coverImageUrl: podcast.cover_image_url,
          category: podcast.category,
          category2: podcast.category_2,
          category3: podcast.category_3,
          language: podcast.language,
          explicit: podcast.explicit,
          copyright: podcast.copyright,
          website: podcast.website,
          ownerName: publisherName,
          ownerEmail: publisherEmail,
          episodes: podcast.episodes.map((episode: any) => ({
            title: episode.title,
            description: episode.description,
            audioUrl: episode.audio_url,
            duration: episode.duration,
            publishDate: episode.publish_date,
            episodeNumber: episode.episode_number,
            season: episode.season_number,
            type: episode.type,
            explicit: episode.explicit,
            imageUrl: episode.image_url,
            author: episode.author || podcast.author,
            subtitle: episode.short_description || '',
            summary: episode.description,
            guid: `${podcast.id}_${episode.id}`
          }))
        });
        
        // Create a blob of the raw XML for potential download
        const blob = new Blob([rssXml], { type: 'application/xml' });
        const downloadUrl = window.URL.createObjectURL(blob);

        // Clear the document and set up our new content
        document.documentElement.innerHTML = '';
        
        // Add necessary meta tags
        const meta = document.createElement('meta');
        meta.setAttribute('http-equiv', 'Content-Type');
        meta.setAttribute('content', 'application/xml');
        document.head.appendChild(meta);
        
        // Add viewport meta for responsive design
        const viewport = document.createElement('meta');
        viewport.setAttribute('name', 'viewport');
        viewport.setAttribute('content', 'width=device-width, initial-scale=1.0');
        document.head.appendChild(viewport);
        
        // Add title
        const title = document.createElement('title');
        title.textContent = `RSS Feed - ${podcast.title}`;
        document.head.appendChild(title);
        
        // Add some custom styling for better readability
        const style = document.createElement('style');
        style.textContent = `
          body {
            font-family: 'Courier New', monospace;
            margin: 0;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            max-width: 1200px;
            margin: 0 auto;
            background-color: #fff;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 1px solid #eaeaea;
          }
          .header h1 {
            margin: 0;
            font-size: 1.5rem;
            color: #333;
          }
          .download-btn {
            background-color: #4a5568;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          }
          .download-btn:hover {
            background-color: #2d3748;
          }
          pre {
            margin: 0;
            overflow-x: auto;
            white-space: pre-wrap;
            word-wrap: break-word;
          }
          .hljs {
            background: #f8f9fa;
            border-radius: 4px;
            padding: 15px;
            font-size: 14px;
            line-height: 1.5;
          }
          @media (max-width: 768px) {
            body {
              padding: 10px;
            }
            .container {
              padding: 15px;
            }
          }
        `;
        document.head.appendChild(style);
        
        // Create the body content
        const container = document.createElement('div');
        container.className = 'container';
        
        // Add a header with download button
        const header = document.createElement('div');
        header.className = 'header';
        
        const heading = document.createElement('h1');
        heading.textContent = `RSS Feed: ${podcast.title}`;
        header.appendChild(heading);
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'download-btn';
        downloadBtn.textContent = 'Download XML';
        downloadBtn.onclick = () => {
          const a = document.createElement('a');
          a.href = downloadUrl;
          a.download = `${podcast.title.replace(/\s+/g, '-').toLowerCase()}-feed.xml`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        };
        header.appendChild(downloadBtn);
        
        container.appendChild(header);
        
        // Create a pre element for the code
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        code.className = 'language-xml hljs';
        code.textContent = rssXml;
        pre.appendChild(code);
        container.appendChild(pre);
        
        document.body.appendChild(container);
        
        // Apply syntax highlighting
        hljs.highlightAll();
        
        // Clean up the blob URL when component unmounts
        return () => {
          window.URL.revokeObjectURL(downloadUrl);
        };
      } catch (error) {
        console.error('Error generating RSS feed:', error);
        toast({
          title: "Error",
          description: "Failed to generate RSS feed",
          variant: "destructive",
        });
      }
    };

    generateAndDisplayRSS();
  }, [podcastId, toast]);

  return null;
};
