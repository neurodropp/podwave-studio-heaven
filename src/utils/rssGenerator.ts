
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
  keywords?: string;
  subtitle?: string;
  author?: string;
  summary?: string;
  guid?: string;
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
  
  // Additional fields for PSP compliance
  ownerName?: string;
  ownerEmail?: string;
  subtitle?: string;
  summary?: string;
  keywords?: string;
  category2?: string;
  category3?: string;
  type?: string;
  complete?: boolean;
  newFeedUrl?: string;
  block?: boolean;
  
  // Add missing properties for publisher and podcast slugs
  publisherSlug?: string;
  podcastSlug?: string;
}

export const generateRSSFeed = (podcast: RSSPodcast): string => {
  const baseUrl = window.location.origin;
  const podcastType = podcast.type || 'episodic'; // Default to episodic if not specified
  
  // Format categories with subcategories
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
    if (podcast.category2) {
      const [mainCategory, subCategory] = podcast.category2.includes('>') 
        ? podcast.category2.split('>')
        : [podcast.category2, null];
      
      if (subCategory) {
        categoriesXml += `
        <itunes:category text="${escapeXml(mainCategory.trim())}">
          <itunes:category text="${escapeXml(subCategory.trim())}"/>
        </itunes:category>`;
      } else {
        categoriesXml += `
        <itunes:category text="${escapeXml(podcast.category2)}"/>`;
      }
    }
    
    // Tertiary category
    if (podcast.category3) {
      const [mainCategory, subCategory] = podcast.category3.includes('>') 
        ? podcast.category3.split('>')
        : [podcast.category3, null];
      
      if (subCategory) {
        categoriesXml += `
        <itunes:category text="${escapeXml(mainCategory.trim())}">
          <itunes:category text="${escapeXml(subCategory.trim())}"/>
        </itunes:category>`;
      } else {
        categoriesXml += `
        <itunes:category text="${escapeXml(podcast.category3)}"/>`;
      }
    }
    
    return categoriesXml;
  };
  
  const episodeItems = podcast.episodes
    .sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime())
    .map(episode => {
      // Generate a stable GUID if not provided
      const guid = episode.guid || `${podcast.id}_${episode.episodeNumber}`;
      
      // Format episode-specific data
      const subtitle = episode.subtitle ? 
        `<itunes:subtitle>${escapeXml(episode.subtitle)}</itunes:subtitle>` : '';
      
      const summary = episode.summary ? 
        `<itunes:summary>${escapeXml(episode.summary)}</itunes:summary>` : '';
      
      const author = episode.author ? 
        `<itunes:author>${escapeXml(episode.author)}</itunes:author>` : '';
      
      const keywords = episode.keywords ? 
        `<itunes:keywords>${escapeXml(episode.keywords)}</itunes:keywords>` : '';
      
      // Add publisher and podcast slug to the episode path if available
      const episodeLink = podcast.publisherSlug && podcast.podcastSlug && episode.guid 
        ? `${baseUrl}/${podcast.publisherSlug}/${podcast.podcastSlug}/${episode.guid}`
        : '';
        
      return `
      <item>
        <title>${escapeXml(episode.title)}</title>
        <description>${escapeXml(episode.description)}</description>
        <content:encoded><![CDATA[${episode.description}]]></content:encoded>
        ${subtitle}
        ${summary}
        ${author}
        <pubDate>${formatRFC2822Date(new Date(episode.publishDate))}</pubDate>
        <enclosure url="${episode.audioUrl}" type="audio/mpeg" length="0" />
        <guid isPermaLink="false">${guid}</guid>
        ${keywords}
        <itunes:duration>${formatDuration(episode.duration)}</itunes:duration>
        <itunes:episode>${episode.episodeNumber}</itunes:episode>
        ${episode.season ? `<itunes:season>${episode.season}</itunes:season>` : ''}
        <itunes:episodeType>${episode.type}</itunes:episodeType>
        ${episode.imageUrl ? `<itunes:image href="${episode.imageUrl}" />` : ''}
        <itunes:explicit>${episode.explicit ? 'yes' : 'no'}</itunes:explicit>
        ${episodeLink ? `<link>${episodeLink}</link>` : ''}
      </item>
    `}).join('\n');

  // Generate owner information
  const ownerInfo = podcast.ownerName || podcast.ownerEmail ? 
    `<itunes:owner>
      ${podcast.ownerName ? `<itunes:name>${escapeXml(podcast.ownerName)}</itunes:name>` : ''}
      ${podcast.ownerEmail ? `<itunes:email>${escapeXml(podcast.ownerEmail)}</itunes:email>` : ''}
    </itunes:owner>` : '';
  
  // Generate additional podcast-level tags
  const subtitle = podcast.subtitle ? 
    `<itunes:subtitle>${escapeXml(podcast.subtitle)}</itunes:subtitle>` : '';
  
  const summary = podcast.summary ? 
    `<itunes:summary>${escapeXml(podcast.summary)}</itunes:summary>` : '';
  
  const keywords = podcast.keywords ? 
    `<itunes:keywords>${escapeXml(podcast.keywords)}</itunes:keywords>` : '';
  
  const newFeedUrl = podcast.newFeedUrl ? 
    `<itunes:new-feed-url>${podcast.newFeedUrl}</itunes:new-feed-url>` : '';
  
  const block = podcast.block ? 
    `<itunes:block>yes</itunes:block>` : '';
  
  const complete = podcast.complete ? 
    `<itunes:complete>yes</itunes:complete>` : '';

  // Generate self-link URL based on publisher and podcast slugs
  const selfLinkUrl = podcast.website ? 
    podcast.website : 
    (podcast.publisherSlug && podcast.podcastSlug) ? 
      `${baseUrl}/api/storage/media/${podcast.publisherSlug}/podcasts/${podcast.podcastSlug}/feed.xml` : 
      `${baseUrl}/api/storage/media/${podcast.id}/feed.xml`;

  console.log("Generated RSS feed self-link URL:", selfLinkUrl);

  // Build the full RSS feed XML with XML declaration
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
    ${subtitle}
    ${summary}
    <link>${podcast.website || baseUrl}</link>
    <language>${podcast.language}</language>
    <copyright>${escapeXml(podcast.copyright || `© ${new Date().getFullYear()} ${podcast.author}`)}</copyright>
    <pubDate>${formatRFC2822Date(new Date())}</pubDate>
    <lastBuildDate>${formatRFC2822Date(new Date())}</lastBuildDate>
    <atom:link href="${selfLinkUrl}" rel="self" type="application/rss+xml" />
    <itunes:author>${escapeXml(podcast.author)}</itunes:author>
    ${ownerInfo}
    <itunes:explicit>${podcast.explicit ? 'yes' : 'no'}</itunes:explicit>
    ${keywords}
    ${podcast.coverImageUrl ? `<itunes:image href="${podcast.coverImageUrl}" />` : ''}
    <image>
      <url>${podcast.coverImageUrl || ''}</url>
      <title>${escapeXml(podcast.title)}</title>
      <link>${podcast.website || baseUrl}</link>
    </image>
    <itunes:type>${podcastType}</itunes:type>
    ${complete}
    ${block}
    ${newFeedUrl}
    ${formatCategories()}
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
