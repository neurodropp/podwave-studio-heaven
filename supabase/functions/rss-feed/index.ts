import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Cache object to store RSS feeds
const rssCache = new Map<string, { xml: string; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const podcastId = url.searchParams.get('podcastId')

    if (!podcastId) {
      return new Response(
        'Missing podcastId parameter',
        { status: 400, headers: corsHeaders }
      )
    }

    // Check cache first
    const cached = rssCache.get(podcastId)
    const now = Date.now()
    if (cached && (now - cached.timestamp) < CACHE_TTL) {
      return new Response(cached.xml, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/xml',
          'Cache-Control': 'public, max-age=300'
        }
      })
    }

    // Fetch podcast data
    const { data: podcast, error: podcastError } = await supabase
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .single()

    if (podcastError) throw podcastError

    // Fetch episodes data
    const { data: episodes, error: episodesError } = await supabase
      .from('episodes')
      .select('*')
      .eq('podcast_id', podcastId)
      .order('publish_date', { ascending: false })

    if (episodesError) throw episodesError

    const rssData = {
      id: podcast.id,
      title: podcast.title,
      description: podcast.description,
      author: podcast.author,
      coverImageUrl: podcast.cover_image_url,
      category: podcast.category,
      language: podcast.language,
      explicit: podcast.explicit,
      copyright: podcast.copyright,
      website: podcast.website,
      episodes: episodes.map(episode => ({
        title: episode.title,
        description: episode.description,
        audioUrl: episode.audio_url,
        duration: episode.duration,
        publishDate: episode.publish_date,
        episodeNumber: episode.episode_number,
        season: episode.season_number,
        type: episode.type,
        explicit: episode.explicit,
        imageUrl: episode.image_url
      }))
    }

    const rssXml = generateRSSFeed(rssData)
    
    // Update cache
    rssCache.set(podcastId, { xml: rssXml, timestamp: now })

    // Set up real-time subscription for this podcast
    const channel = supabase.channel(`rss_${podcastId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'podcasts',
        filter: `id=eq.${podcastId}`
      }, () => {
        // Invalidate cache on podcast changes
        rssCache.delete(podcastId)
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'episodes',
        filter: `podcast_id=eq.${podcastId}`
      }, () => {
        // Invalidate cache on episode changes
        rssCache.delete(podcastId)
      })
      .subscribe()

    return new Response(
      rssXml,
      { 
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/xml',
          'Cache-Control': 'public, max-age=300'
        }
      }
    )
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})

// RSS Feed Generator functions
const generateRSSFeed = (podcast) => {
  const baseUrl = 'https://your-app-url.com' // Replace with your actual base URL
  
  const episodeItems = podcast.episodes
    .map(episode => `
      <item>
        <title>${escapeXml(episode.title)}</title>
        <description>${escapeXml(episode.description)}</description>
        <pubDate>${formatRFC2822Date(new Date(episode.publishDate))}</pubDate>
        <enclosure url="${episode.audioUrl}" type="audio/mpeg" />
        <guid isPermaLink="false">${podcast.id}_${episode.episodeNumber}</guid>
        <itunes:duration>${formatDuration(episode.duration)}</itunes:duration>
        <itunes:episode>${episode.episodeNumber}</itunes:episode>
        ${episode.season ? `<itunes:season>${episode.season}</itunes:season>` : ''}
        <itunes:episodeType>${episode.type}</itunes:episodeType>
        ${episode.imageUrl ? `<itunes:image href="${episode.imageUrl}" />` : ''}
        <itunes:explicit>${episode.explicit ? 'yes' : 'no'}</itunes:explicit>
      </item>
    `).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>${escapeXml(podcast.title)}</title>
    <description>${escapeXml(podcast.description)}</description>
    <link>${podcast.website || baseUrl}</link>
    <language>${podcast.language}</language>
    <copyright>${escapeXml(podcast.copyright || `© ${new Date().getFullYear()} ${podcast.author}`)}</copyright>
    <pubDate>${formatRFC2822Date(new Date())}</pubDate>
    <lastBuildDate>${formatRFC2822Date(new Date())}</lastBuildDate>
    <itunes:author>${escapeXml(podcast.author)}</itunes:author>
    <itunes:explicit>${podcast.explicit ? 'yes' : 'no'}</itunes:explicit>
    ${podcast.coverImageUrl ? `<itunes:image href="${podcast.coverImageUrl}" />` : ''}
    <itunes:category text="${escapeXml(podcast.category)}" />
    ${episodeItems}
  </channel>
</rss>`
}

const escapeXml = (unsafe: string): string => {
  return unsafe?.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '&': return '&amp;'
      case '\'': return '&apos;'
      case '"': return '&quot;'
      default: return c
    }
  }) ?? ''
}

// RFC2822 date format function
const formatRFC2822Date = (date: Date): string => {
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

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}