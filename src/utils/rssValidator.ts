
import { ValidationResult, EpisodeValidation, TestResult } from "@/types/rssValidator";

export async function validateRssFeed(feedUrl: string): Promise<ValidationResult> {
  try {
    // Check if the URL is valid
    if (!isValidUrl(feedUrl)) {
      throw new Error("Please enter a valid URL");
    }

    // Add proxy to avoid CORS issues in browser environment
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}`;
    
    // Fetch the feed
    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/xml, text/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch feed: ${response.status} ${response.statusText}`);
    }

    const xmlText = await response.text();
    
    // Parse the XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    
    // Check if there was a parsing error
    const parserError = xmlDoc.querySelector("parsererror");
    if (parserError) {
      throw new Error("The feed is not valid XML: " + parserError.textContent);
    }

    // Initialize the result object
    const result: ValidationResult = {
      feedUrl,
      title: getElementText(xmlDoc, "channel > title") || "Unknown Podcast",
      link: getElementText(xmlDoc, "channel > link"),
      description: getElementText(xmlDoc, "channel > description"),
      language: getElementText(xmlDoc, "channel > language"),
      copyright: getElementText(xmlDoc, "channel > copyright"),
      lastBuildDate: getElementText(xmlDoc, "channel > lastBuildDate"),
      imageUrl: getElementText(xmlDoc, "channel > image > url") || 
                xmlDoc.querySelector("channel > itunes\\:image, channel > image")?.getAttribute("href") || 
                undefined,
      author: getElementText(xmlDoc, "channel > itunes\\:author") || 
              getElementText(xmlDoc, "channel > author") || 
              undefined,
      email: getElementText(xmlDoc, "channel > itunes\\:owner > itunes\\:email") || undefined,
      explicit: getElementText(xmlDoc, "channel > itunes\\:explicit") === "yes",
      categories: getCategories(xmlDoc),
      generator: getElementText(xmlDoc, "channel > generator"),
      
      basics: validateBasics(xmlDoc, feedUrl),
      seo: validateSEO(xmlDoc, feedUrl),
      apple: validateApple(xmlDoc, feedUrl),
      psp: validatePSP(xmlDoc),
      
      episodes: validateEpisodes(xmlDoc),
      
      issueCount: 0,
      warningCount: 0,
      recommendations: generateRecommendations(xmlDoc, feedUrl),
      
      rawFeed: xmlText,
    };

    // Count issues and warnings
    result.issueCount = countIssues(result);
    result.warningCount = countWarnings(result);

    return result;
  } catch (error) {
    console.error("Error validating feed:", error);
    throw error;
  }
}

// Helper functions
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function getElementText(doc: Document | Element, selector: string): string | null {
  const element = doc.querySelector(selector);
  return element ? element.textContent : null;
}

function getCategories(doc: Document): string[] {
  const categories: string[] = [];
  const categoryElements = doc.querySelectorAll("channel > itunes\\:category");
  
  categoryElements.forEach(category => {
    const mainCategory = category.getAttribute("text");
    if (mainCategory) {
      const subCategories = category.querySelectorAll("itunes\\:category");
      if (subCategories.length > 0) {
        subCategories.forEach(sub => {
          const subCategory = sub.getAttribute("text");
          if (subCategory) {
            categories.push(`${mainCategory} > ${subCategory}`);
          }
        });
      } else {
        categories.push(mainCategory);
      }
    }
  });
  
  return categories;
}

function validateBasics(doc: Document, feedUrl: string) {
  const tests: TestResult[] = [];
  
  // Is something there?
  tests.push({
    status: 'pass',
    description: 'Is something there?',
    details: 'We successfully retrieved content from the feed URL.'
  });
  
  // Is it XML?
  const parserError = doc.querySelector("parsererror");
  tests.push({
    status: parserError ? 'fail' : 'pass',
    description: 'Is it XML?',
    details: parserError 
      ? 'The feed is not valid XML.' 
      : 'The feed is valid XML.'
  });
  
  // Is it an RSS feed?
  const rssRoot = doc.querySelector("rss");
  tests.push({
    status: rssRoot ? 'pass' : 'fail',
    description: 'Is it an RSS feed?',
    details: rssRoot 
      ? 'The feed is a valid RSS feed.' 
      : 'The feed is not an RSS feed (missing RSS root element).'
  });
  
  // Is the feed delivered securely?
  tests.push({
    status: feedUrl.startsWith('https://') ? 'pass' : 'fail',
    description: 'Is the feed delivered securely?',
    details: feedUrl.startsWith('https://') 
      ? 'The feed is delivered over HTTPS.' 
      : 'The feed is not delivered over HTTPS. Apple Podcasts requires SSL-encrypted feeds.'
  });
  
  return {
    title: 'Basics',
    tests
  };
}

function validateSEO(doc: Document, feedUrl: string) {
  const tests: TestResult[] = [];
  
  // Does the podcast feed have a "good" URL?
  const badDomains = ['feedburner.com', 'anchor.fm', 'soundcloud.com/feeds'];
  const urlHasBadDomain = badDomains.some(domain => feedUrl.includes(domain));
  
  tests.push({
    status: urlHasBadDomain ? 'warning' : 'pass',
    description: 'Does the podcast feed have a "good" URL?',
    details: urlHasBadDomain 
      ? 'The feed URL uses a third-party domain which could cause issues for ownership verification.' 
      : 'The feed URL appears to be on your own domain.'
  });
  
  return {
    title: 'Sharing & SEO',
    tests
  };
}

function validateApple(doc: Document, feedUrl: string) {
  const tests: TestResult[] = [];
  
  // Cover art test
  const imageUrl = getElementText(doc, "channel > image > url") || 
                   doc.querySelector("channel > itunes\\:image")?.getAttribute("href");
  
  if (imageUrl) {
    // We would need to actually load the image to check dimensions
    // For now we'll just mark it as "needs manual verification"
    tests.push({
      status: 'warning',
      description: 'Cover art',
      details: 'The feed has cover art, but we cannot automatically verify if it meets the size requirements (1,400–3,000 pixels square).'
    });
  } else {
    tests.push({
      status: 'fail',
      description: 'Cover art',
      details: 'No cover art found. Apple Podcasts requires artwork between 1,400–3,000 pixels square.'
    });
  }
  
  // Apple Podcasts category
  const hasCategory = doc.querySelector("channel > itunes\\:category") !== null;
  tests.push({
    status: hasCategory ? 'pass' : 'fail',
    description: 'Is there a valid Apple Podcasts category?',
    details: hasCategory 
      ? 'The feed has at least one iTunes category.' 
      : 'No iTunes category found. This is required for Apple Podcasts.'
  });
  
  // iTunes summary
  const hasSummary = doc.querySelector("channel > itunes\\:summary") !== null;
  const hasDescription = doc.querySelector("channel > description") !== null;
  tests.push({
    status: hasSummary || hasDescription ? 'pass' : 'fail',
    description: 'Is there an Apple Podcasts summary?',
    details: hasSummary 
      ? 'The feed has an iTunes summary.' 
      : (hasDescription 
        ? 'The feed has a description but no iTunes summary.' 
        : 'No iTunes summary or description found. This is required for Apple Podcasts.')
  });
  
  // Search metadata
  const hasTitle = getElementText(doc, "channel > title") !== null;
  const hasAuthor = doc.querySelector("channel > itunes\\:author") !== null;
  
  tests.push({
    status: (hasTitle && hasAuthor && (hasSummary || hasDescription)) ? 'pass' : 'fail',
    description: 'Does it have everything it needs to be searched properly?',
    details: (hasTitle && hasAuthor && (hasSummary || hasDescription)) 
      ? 'The feed has all required metadata for search (title, author, description).' 
      : 'The feed is missing one or more required metadata fields for search (title, author, description).'
  });
  
  // Episode file extensions
  let episodesWithoutExtensions = 0;
  const enclosures = doc.querySelectorAll("item > enclosure");
  enclosures.forEach(enc => {
    const url = enc.getAttribute("url") || "";
    if (!url.match(/\.(mp3|m4a|mp4|wav|ogg)$/i)) {
      episodesWithoutExtensions++;
    }
  });
  
  tests.push({
    status: episodesWithoutExtensions === 0 ? 'pass' : 'fail',
    description: 'Do episode links have file extensions?',
    details: episodesWithoutExtensions === 0 
      ? 'All episode enclosures have valid file extensions.' 
      : `${episodesWithoutExtensions} episode(s) have enclosures without valid file extensions. Apple Podcasts requires file extensions.`
  });
  
  // Test for HEAD and byte-range support would require actual HTTP requests to the media files
  // We'll mark these as warnings for manual verification
  tests.push({
    status: 'warning',
    description: 'Support for HTTP HEAD requests',
    details: 'This requires testing the media hosting server and cannot be automatically verified in the browser.'
  });
  
  tests.push({
    status: 'warning',
    description: 'Byte-range support',
    details: 'This requires testing the media hosting server and cannot be automatically verified in the browser.'
  });
  
  return {
    title: 'Apple Podcasts',
    tests
  };
}

function validatePSP(doc: Document) {
  const tests: TestResult[] = [];
  
  // Required namespaces
  const namespaces = [
    { name: 'iTunes', attr: 'xmlns:itunes', value: 'http://www.itunes.com/dtds/podcast-1.0.dtd' },
    { name: 'Content', attr: 'xmlns:content', value: 'http://purl.org/rss/1.0/modules/content/' }
  ];
  
  let missingNamespaces = 0;
  const rssElement = doc.querySelector('rss');
  
  if (rssElement) {
    namespaces.forEach(ns => {
      const hasNs = rssElement.hasAttribute(ns.attr) && 
                    rssElement.getAttribute(ns.attr) === ns.value;
      if (!hasNs) missingNamespaces++;
    });
  } else {
    missingNamespaces = namespaces.length;
  }
  
  tests.push({
    status: missingNamespaces === 0 ? 'pass' : 'fail',
    description: 'Required namespaces',
    details: missingNamespaces === 0 
      ? 'The feed has all required namespaces.' 
      : `The feed is missing ${missingNamespaces} required namespace(s).`
  });
  
  // Required channel elements
  const requiredChannelElements = [
    'title', 'description', 'link', 'language', 'itunes:image'
  ];
  
  let missingChannelElements = 0;
  requiredChannelElements.forEach(element => {
    const selector = element.includes(':') 
      ? `channel > ${element}` 
      : `channel > ${element}`;
    
    const hasElement = element.includes(':')
      ? doc.querySelector(selector) !== null
      : getElementText(doc, selector) !== null;
    
    if (!hasElement) missingChannelElements++;
  });
  
  tests.push({
    status: missingChannelElements === 0 ? 'pass' : 'fail',
    description: 'Required channel elements',
    details: missingChannelElements === 0 
      ? 'The feed has all required channel elements.' 
      : `The feed is missing ${missingChannelElements} required channel element(s).`
  });
  
  // Recommended channel elements
  const recommendedChannelElements = [
    'itunes:author', 'itunes:owner', 'itunes:category', 'copyright'
  ];
  
  let missingRecommendedChannelElements = 0;
  recommendedChannelElements.forEach(element => {
    const selector = `channel > ${element}`;
    const hasElement = doc.querySelector(selector) !== null;
    if (!hasElement) missingRecommendedChannelElements++;
  });
  
  tests.push({
    status: missingRecommendedChannelElements === 0 ? 'pass' : 'warning',
    description: 'Recommended channel elements',
    details: missingRecommendedChannelElements === 0 
      ? 'The feed has all recommended channel elements.' 
      : `The feed is missing ${missingRecommendedChannelElements} recommended channel element(s).`
  });
  
  // Required item elements
  let items = Array.from(doc.querySelectorAll('item'));
  let itemsWithIssues = 0;
  
  if (items.length > 0) {
    const requiredItemElements = [
      'title', 'description', 'enclosure', 'guid', 'pubDate'
    ];
    
    items.forEach(item => {
      let hasAllRequired = true;
      
      requiredItemElements.forEach(element => {
        if (element === 'enclosure') {
          const hasElement = item.querySelector(element) !== null;
          if (!hasElement) hasAllRequired = false;
        } else {
          const hasElement = item.querySelector(element)?.textContent?.trim() !== '';
          if (!hasElement) hasAllRequired = false;
        }
      });
      
      if (!hasAllRequired) itemsWithIssues++;
    });
  } else {
    itemsWithIssues = 1; // No items is an issue
  }
  
  tests.push({
    status: itemsWithIssues === 0 ? 'pass' : 'fail',
    description: 'Required item elements',
    details: itemsWithIssues === 0 
      ? 'All episodes have the required elements.' 
      : `${itemsWithIssues} episode(s) are missing required elements.`
  });
  
  // Recommended item elements
  const recommendedItemElements = [
    'itunes:title', 'itunes:duration', 'itunes:image'
  ];
  
  let itemsWithMissingRecommended = 0;
  
  if (items.length > 0) {
    items.forEach(item => {
      let hasMissingRecommended = false;
      
      recommendedItemElements.forEach(element => {
        const hasElement = item.querySelector(element) !== null;
        if (!hasElement) hasMissingRecommended = true;
      });
      
      if (hasMissingRecommended) itemsWithMissingRecommended++;
    });
  }
  
  tests.push({
    status: itemsWithMissingRecommended === 0 ? 'pass' : 'warning',
    description: 'Recommended item elements',
    details: itemsWithMissingRecommended === 0 
      ? 'All episodes have the recommended elements.' 
      : `${itemsWithMissingRecommended} episode(s) are missing recommended elements.`
  });
  
  return {
    title: 'Podcast Standards Project',
    tests
  };
}

function validateEpisodes(doc: Document): EpisodeValidation[] {
  const episodes: EpisodeValidation[] = [];
  const items = doc.querySelectorAll('item');
  
  items.forEach(item => {
    const title = item.querySelector('title')?.textContent || 'Untitled Episode';
    const pubDate = item.querySelector('pubDate')?.textContent || 'Unknown Date';
    const duration = item.querySelector('itunes\\:duration')?.textContent || undefined;
    
    const enclosure = item.querySelector('enclosure');
    const audioUrl = enclosure?.getAttribute('url') || '';
    const fileSize = enclosure?.getAttribute('length') 
      ? parseInt(enclosure.getAttribute('length') || '0') 
      : undefined;
    const fileType = enclosure?.getAttribute('type') || undefined;
    
    const guid = item.querySelector('guid')?.textContent || '';
    const hasImage = item.querySelector('itunes\\:image') !== null;
    
    const issues: string[] = [];
    
    // Collect issues
    if (!title || title.trim() === '') issues.push('Missing episode title');
    if (!pubDate || pubDate.trim() === '') issues.push('Missing publication date');
    if (!audioUrl) issues.push('Missing audio file URL');
    if (!duration) issues.push('Missing duration');
    if (!guid) issues.push('Missing GUID');
    if (!hasImage) issues.push('Missing episode-specific image');
    
    episodes.push({
      title,
      pubDate,
      duration,
      audioUrl,
      fileSize,
      fileType,
      guid,
      hasImage,
      issues
    });
  });
  
  return episodes;
}

function generateRecommendations(doc: Document, feedUrl: string): string[] {
  const recommendations: string[] = [];
  
  // Check HTTPS
  if (!feedUrl.startsWith('https://')) {
    recommendations.push('Switch to HTTPS for your feed URL to meet Apple Podcasts requirements.');
  }
  
  // Check for media prefix namespace
  const rssElement = doc.querySelector('rss');
  if (rssElement && !rssElement.hasAttribute('xmlns:media')) {
    recommendations.push('Add the Media RSS namespace to enable media-specific features.');
  }
  
  // Check for podcast namespace
  if (rssElement && !rssElement.hasAttribute('xmlns:podcast')) {
    recommendations.push('Add the Podcast Index namespace (xmlns:podcast="https://podcastindex.org/namespace/1.0") to enable podcast 2.0 features.');
  }
  
  // Check for episode numbers
  let hasEpisodeNumbers = false;
  const episodes = doc.querySelectorAll('item');
  for (let i = 0; i < episodes.length; i++) {
    if (episodes[i].querySelector('itunes\\:episode')) {
      hasEpisodeNumbers = true;
      break;
    }
  }
  
  if (!hasEpisodeNumbers && episodes.length > 0) {
    recommendations.push('Add <itunes:episode> tags to your episodes for better organization in podcast apps.');
  }
  
  // Check for season numbers
  let hasSeasonNumbers = false;
  for (let i = 0; i < episodes.length; i++) {
    if (episodes[i].querySelector('itunes\\:season')) {
      hasSeasonNumbers = true;
      break;
    }
  }
  
  if (!hasSeasonNumbers && episodes.length > 0) {
    recommendations.push('Add <itunes:season> tags to your episodes if your podcast is organized into seasons.');
  }
  
  // Check for transcript links
  let hasTranscripts = false;
  for (let i = 0; i < episodes.length; i++) {
    if (episodes[i].querySelector('podcast\\:transcript')) {
      hasTranscripts = true;
      break;
    }
  }
  
  if (!hasTranscripts && episodes.length > 0) {
    recommendations.push('Add podcast:transcript tags to improve accessibility and SEO.');
  }
  
  // Check for funding links
  if (!doc.querySelector('channel > podcast\\:funding')) {
    recommendations.push('Add podcast:funding tags if you accept donations or have a membership program.');
  }
  
  return recommendations;
}

function countIssues(result: ValidationResult): number {
  let count = 0;
  
  // Count issues in each section
  const sections = [result.basics, result.seo, result.apple, result.psp];
  sections.forEach(section => {
    section.tests.forEach(test => {
      if (test.status === 'fail') count++;
    });
  });
  
  // Count episode issues
  result.episodes.forEach(episode => {
    count += episode.issues.length;
  });
  
  return count;
}

function countWarnings(result: ValidationResult): number {
  let count = 0;
  
  // Count warnings in each section
  const sections = [result.basics, result.seo, result.apple, result.psp];
  sections.forEach(section => {
    section.tests.forEach(test => {
      if (test.status === 'warning') count++;
    });
  });
  
  return count;
}
