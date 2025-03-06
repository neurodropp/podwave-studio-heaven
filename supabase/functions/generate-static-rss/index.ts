
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Cache object to track last update times to prevent duplicate processing
const processedCache = new Map<string, number>();

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('RSS Generation function invoked');
    const url = new URL(req.url);
    
    // Get podcast ID from query param or body
    let podcastId: string | null = null;
    let publisherSlug: string | null = null;
    let podcastSlug: string | null = null;
    let createBucket: boolean = false;
    
    if (req.method === 'POST') {
      try {
        const body = await req.json();
        podcastId = body.podcastId || null;
        publisherSlug = body.publisherSlug || null;
        podcastSlug = body.podcastSlug || null;
        createBucket = !!body.createBucket;
      } catch (e) {
        console.error('Error parsing JSON body:', e);
      }
    } else {
      podcastId = url.searchParams.get('podcastId');
      publisherSlug = url.searchParams.get('publisherSlug');
      podcastSlug = url.searchParams.get('podcastSlug');
    }

    // Check if the storage bucket exists; if not, create it
    async function ensureRssBucketExists() {
      try {
        const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
        
        if (bucketError) {
          console.error('Error listing buckets:', bucketError);
          throw bucketError;
        }
        
        const rssBucketExists = buckets?.some(bucket => bucket.name === 'rss-feeds');
        
        if (!rssBucketExists) {
          console.log('RSS feeds bucket does not exist, creating it');
          const { error } = await supabase.storage.createBucket('rss-feeds', {
            public: true,
            fileSizeLimit: 5242880, // 5MB
          });
          
          if (error) {
            console.error('Error creating rss-feeds bucket:', error);
            throw error;
          }
          
          console.log('RSS feeds bucket created successfully');
        } else {
          console.log('RSS feeds bucket already exists');
        }
      } catch (error) {
        console.error('Error ensuring bucket exists:', error);
        throw error;
      }
    }

    // If only creating the bucket, do that and return
    if (createBucket) {
      await ensureRssBucketExists();
      return new Response(
        JSON.stringify({ message: 'RSS feeds bucket created or verified' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate parameters - need either podcast ID or both publisher and podcast slugs
    if (!podcastId && (!publisherSlug || !podcastSlug)) {
      return new Response(
        JSON.stringify({ error: 'Missing podcast identifier. Provide either podcastId or both publisherSlug and podcastSlug' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Function to get podcast data by ID or slugs
    async function fetchPodcastData() {
      let query;
      
      if (podcastId) {
        // Query by ID
        query = supabase
          .from('podcasts')
          .select(`
            *,
            publisher:publishers(id, name, slug),
            episodes(*)
          `)
          .eq('id', podcastId);
      } else {
        // Query by slugs
        query = supabase
          .from('podcasts')
          .select(`
            *,
            publisher:publishers(id, name, slug),
            episodes(*)
          `)
          .eq('slug', podcastSlug);
          
        // Get publisher by slug
        const { data: publisher, error: publisherError } = await supabase
          .from('publishers')
          .select('id')
          .eq('slug', publisherSlug)
          .single();
          
        if (publisherError || !publisher) {
          throw new Error(`Publisher not found: ${publisherError?.message || 'No matching publisher'}`);
        }
        
        // Add publisher filter
        query = query.eq('publisher_id', publisher.id);
      }
      
      const { data, error } = await query.single();
      
      if (error) {
        throw error;
      }
      
      return data;
    }

    // Generate the RSS XML content
    async function generateRSSContent(podcast) {
      // Add slug information
      podcast.publisherSlug = podcast.publisher?.slug;
      podcast.podcastSlug = podcast.slug;
      
      // Format podcast data into RSS XML
      const episodeItems = podcast.episodes
        .sort((a, b) => new Date(b.publish_date).getTime() - new Date(a.publish_date).getTime())
        .map(episode => {
          const guid = `${podcast.id}_${episode.episode_number}`;
          
          return `
          <item>
            <title>${escapeXml(episode.title)}</title>
            <description>${escapeXml(episode.description)}</description>
            <content:encoded><![CDATA[${episode.description}]]></content:encoded>
            <pubDate>${formatRFC2822Date(new Date(episode.publish_date))}</pubDate>
            <enclosure url="${episode.audio_url}" type="audio/mpeg" length="0" />
            <guid isPermaLink="false">${guid}</guid>
            <itunes:duration>${formatDuration(episode.duration)}</itunes:duration>
            <itunes:episode>${episode.episode_number}</itunes:episode>
            ${episode.season_number ? `<itunes:season>${episode.season_number}</itunes:season>` : ''}
            <itunes:episodeType>${episode.type}</itunes:episodeType>
            ${episode.image_url ? `<itunes:image href="${episode.image_url}" />` : ''}
            <itunes:explicit>${episode.explicit ? 'yes' : 'no'}</itunes:explicit>
          </item>
        `}).join('\n');
      
      // Generate self-link URL based on publisher and podcast slugs
      const selfLinkUrl = podcast.publisherSlug && podcast.podcastSlug ? 
        `${supabaseUrl}/storage/v1/object/public/rss-feeds/${podcast.publisherSlug}/${podcast.podcastSlug}/feed.xml` : 
        `${supabaseUrl}/storage/v1/object/public/rss-feeds/${podcast.id}/feed.xml`;
      
      // Format categories
      const formatCategories = () => {
        let categoriesXml = '';
        
        // Primary category
        if (podcast.category) {
          const [mainCategory, subCategory] = podcast.category.includes('>') 
            ? podcast.category.split('>')
            : [podcast.category, null];
          
          if (subCategory) {
            categoriesXml += `
            <itunes:category text="${escapeXml(mainCategory.trim())}">
              <itunes:category text="${escapeXml(subCategory.trim())}"/>
            </itunes:category>`;
          } else {
            categoriesXml += `
            <itunes:category text="${escapeXml(podcast.category)}"/>`;
          }
        }
        
        // Secondary category
        if (podcast.category_2) {
          const [mainCategory, subCategory] = podcast.category_2.includes('>') 
            ? podcast.category_2.split('>')
            : [podcast.category_2, null];
          
          if (subCategory) {
            categoriesXml += `
            <itunes:category text="${escapeXml(mainCategory.trim())}">
              <itunes:category text="${escapeXml(subCategory.trim())}"/>
            </itunes:category>`;
          } else {
            categoriesXml += `
            <itunes:category text="${escapeXml(podcast.category_2)}"/>`;
          }
        }
        
        return categoriesXml;
      };
      
      // Build the full RSS feed XML
      return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" 
     xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
     xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>${escapeXml(podcast.title)}</title>
    <description>${escapeXml(podcast.description)}</description>
    <content:encoded><![CDATA[${podcast.description}]]></content:encoded>
    <link>${podcast.website || supabaseUrl}</link>
    <language>${podcast.language}</language>
    <copyright>${escapeXml(podcast.copyright || `© ${new Date().getFullYear()} ${podcast.author}`)}</copyright>
    <pubDate>${formatRFC2822Date(new Date())}</pubDate>
    <lastBuildDate>${formatRFC2822Date(new Date())}</lastBuildDate>
    <atom:link href="${selfLinkUrl}" rel="self" type="application/rss+xml" />
    <itunes:author>${escapeXml(podcast.author)}</itunes:author>
    <itunes:explicit>${podcast.explicit ? 'yes' : 'no'}</itunes:explicit>
    ${podcast.cover_image_url ? `<itunes:image href="${podcast.cover_image_url}" />` : ''}
    <image>
      <url>${podcast.cover_image_url || ''}</url>
      <title>${escapeXml(podcast.title)}</title>
      <link>${podcast.website || supabaseUrl}</link>
    </image>
    <itunes:type>episodic</itunes:type>
    ${formatCategories()}
    ${episodeItems}
  </channel>
</rss>`;
    }

    // Common utility functions
    function escapeXml(unsafe: string): string {
      return unsafe?.replace(/[<>&'"]/g, (c) => {
        switch (c) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          case '\'': return '&apos;';
          case '"': return '&quot;';
          default: return c;
        }
      }) ?? '';
    }

    function formatRFC2822Date(date: Date): string {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const pad = (num: number) => num.toString().padStart(2, '0');
      
      const offset = -date.getTimezoneOffset();
      const offsetHours = Math.abs(Math.floor(offset / 60));
      const offsetMinutes = Math.abs(offset % 60);
      const offsetSign = offset >= 0 ? '+' : '-';
      
      return `${days[date.getDay()]}, ${pad(date.getDate())} ${months[date.getMonth()]} ${date.getFullYear()} ` +
             `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ` +
             `${offsetSign}${pad(offsetHours)}${pad(offsetMinutes)}`;
    }

    function formatDuration(seconds: number): string {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const remainingSeconds = seconds % 60;

      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
      }
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Check if the storage bucket exists; if not, create it
    async function ensureRssBucketExists() {
      const { data: buckets } = await supabase.storage.listBuckets();
      
      const rssBucketExists = buckets?.some(bucket => bucket.name === 'rss-feeds');
      
      if (!rssBucketExists) {
        console.log('RSS feeds bucket does not exist, creating it');
        const { error } = await supabase.storage.createBucket('rss-feeds', {
          public: true,
          fileSizeLimit: 5242880, // 5MB
        });
        
        if (error) {
          console.error('Error creating rss-feeds bucket:', error);
          throw error;
        }
        
        console.log('RSS feeds bucket created successfully');
      }
    }

    // Main execution starts here
    await ensureRssBucketExists();
    const podcast = await fetchPodcastData();
    
    // Get the correct slugs
    const pSlug = podcast.publisher?.slug || publisherSlug;
    const podSlug = podcast.slug || podcastSlug;
    
    // Skip processing if this podcast was recently processed (within the last 10 seconds)
    const cacheKey = `${podcast.id}`;
    const now = Date.now();
    const lastProcessed = processedCache.get(cacheKey) || 0;
    
    if (now - lastProcessed < 10000) {
      console.log(`Skipping RSS generation for podcast ${podcast.title} - recently processed`);
      return new Response(
        JSON.stringify({ message: 'Skipped - recently processed', podcastId: podcast.id }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Update the cache
    processedCache.set(cacheKey, now);
    
    // Generate the RSS XML content
    const rssContent = await generateRSSContent(podcast);
    
    // Define the path where we'll store the RSS feed
    let storagePath;
    
    // Path by slug if available, otherwise by ID
    if (pSlug && podSlug) {
      storagePath = `${pSlug}/${podSlug}/feed.xml`;
    } else {
      storagePath = `${podcast.id}/feed.xml`;
    }
    
    console.log(`Uploading RSS feed to: ${storagePath}`);
    
    // Make sure the directory exists by creating a zero-byte placeholder if needed
    try {
      const dirPath = pSlug && podSlug ? `${pSlug}/${podSlug}` : podcast.id;
      const { data: listData, error: listError } = await supabase.storage
        .from('rss-feeds')
        .list(dirPath);
        
      if (listError && listError.message.includes('The specified key does not exist')) {
        // Directory doesn't exist, create a placeholder
        console.log('Creating directory structure');
        
        // Try to create an empty file in the directory path to ensure it exists
        const { error: placeholderError } = await supabase.storage
          .from('rss-feeds')
          .upload(`${dirPath}/.placeholder`, new Uint8Array(0), {
            contentType: 'text/plain',
            upsert: true
          });
          
        if (placeholderError) {
          console.error('Error creating directory structure:', placeholderError);
        }
      }
    } catch (dirError) {
      console.error('Error checking directory:', dirError);
      // Continue anyway, the upload might still work
    }
    
    // Upload the XML file to the storage bucket
    const { error: uploadError } = await supabase.storage
      .from('rss-feeds')
      .upload(storagePath, rssContent, {
        contentType: 'application/xml',
        cacheControl: 'public, max-age=300',
        upsert: true
      });
    
    if (uploadError) {
      console.error('Error uploading RSS feed:', uploadError);
      throw uploadError;
    }
    
    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('rss-feeds')
      .getPublicUrl(storagePath);
    
    console.log(`RSS feed generated successfully at: ${publicUrl}`);
    
    return new Response(
      JSON.stringify({ 
        message: 'RSS feed generated successfully', 
        url: publicUrl,
        podcastId: podcast.id,
        publisherSlug: pSlug,
        podcastSlug: podSlug
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate' 
        } 
      }
    );
  } catch (error) {
    console.error('Error generating RSS feed:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
