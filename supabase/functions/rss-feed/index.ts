import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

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

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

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
        <pubDate>${formatRFC2822(new Date(episode.publishDate))}</pubDate>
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
    <pubDate>${formatRFC2822(new Date())}</pubDate>
    <lastBuildDate>${formatRFC2822(new Date())}</lastBuildDate>
    <itunes:author>${escapeXml(podcast.author)}</itunes:author>
    <itunes:explicit>${podcast.explicit ? 'yes' : 'no'}</itunes:explicit>
    ${podcast.coverImageUrl ? `<itunes:image href="${podcast.coverImageUrl}" />` : ''}
    <itunes:category text="${escapeXml(podcast.category)}" />
    ${episodeItems}
  </channel>
</rss>`
}

const escapeXml = (unsafe: string): string => {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '&': return '&amp;'
      case '\'': return '&apos;'
      case '"': return '&quot;'
      default: return c
    }
  })
}

const formatRFC2822 = (date: Date): string => {
  return date.toUTCString()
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