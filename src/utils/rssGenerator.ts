import { format } from 'date-fns';

interface RSSEpisode {
  title: string;
  description: string;
  audioUrl: string;
  duration: number;
  publishDate: string;
  episodeNumber: number;
  season?: number;
  type: string;
  explicit: boolean;
  imageUrl?: string;
}

interface RSSPodcast {
  id: string;
  title: string;
  description: string;
  author: string;
  coverImageUrl?: string;
  category: string;
  language: string;
  explicit: boolean;
  copyright?: string;
  website?: string;
  episodes: RSSEpisode[];
}

export const generateRSSFeed = (podcast: RSSPodcast): string => {
  const baseUrl = window.location.origin;
  
  const episodeItems = podcast.episodes
    .sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime())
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
    `).join('\n');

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
</rss>`;
};

const escapeXml = (unsafe: string): string => {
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
};

// RFC2822 date format function to replace the removed formatRFC2822
const formatRFC2822Date = (date: Date): string => {
  return format(date, 'EEE, dd MMM yyyy HH:mm:ss xxxx');
};

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};
