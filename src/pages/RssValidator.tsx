
import { useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { RssValidatorForm } from "@/components/rss/RssValidatorForm";
import { RssValidationResults } from "@/components/rss/RssValidationResults";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RssValidator() {
  const [feedUrl, setFeedUrl] = useState<string>("");
  const [validationResults, setValidationResults] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFeed = async (url: string) => {
    if (!url) return;
    
    setFeedUrl(url);
    setIsValidating(true);
    setError(null);
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch RSS feed: ${response.statusText}`);
      }
      
      const xmlText = await response.text();
      const results = await validateRssFeed(xmlText);
      setValidationResults(results);
    } catch (err) {
      console.error("Error validating feed:", err);
      setError(err instanceof Error ? err.message : "Failed to validate feed");
      setValidationResults(null);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <PublicLayout>
      <div className="container py-10">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Podcast RSS Feed Validator</CardTitle>
            <CardDescription>
              Check if your podcast RSS feed meets the required standards for podcast platforms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RssValidatorForm 
              onValidate={validateFeed} 
              isValidating={isValidating} 
              initialUrl={feedUrl}
            />
            
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-600">
                {error}
              </div>
            )}
            
            {validationResults && (
              <RssValidationResults results={validationResults} />
            )}
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}

// Validate the RSS feed XML
const validateRssFeed = async (xmlText: string): Promise<any> => {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    
    // Check for parsing errors
    const parserError = xmlDoc.querySelector("parsererror");
    if (parserError) {
      throw new Error("XML parsing error: " + parserError.textContent);
    }
    
    const results = {
      title: getTagContent(xmlDoc, "channel > title"),
      description: getTagContent(xmlDoc, "channel > description"),
      link: getTagContent(xmlDoc, "channel > link"),
      language: getTagContent(xmlDoc, "channel > language"),
      author: getTagContent(xmlDoc, "channel > itunes\\:author"),
      ownerName: getTagContent(xmlDoc, "channel > itunes\\:owner > itunes\\:name"),
      ownerEmail: getTagContent(xmlDoc, "channel > itunes\\:owner > itunes\\:email"),
      image: getTagAttribute(xmlDoc, "channel > itunes\\:image", "href"),
      explicit: getTagContent(xmlDoc, "channel > itunes\\:explicit"),
      category: getCategory(xmlDoc),
      episodes: getEpisodes(xmlDoc),
      issues: validateRequirements(xmlDoc),
      recommendations: generateRecommendations(xmlDoc),
    };
    
    return results;
  } catch (error) {
    console.error("Validation error:", error);
    throw error;
  }
};

// Helper functions for validation
const getTagContent = (doc: Document, selector: string): string => {
  const element = doc.querySelector(selector);
  return element ? element.textContent || "" : "";
};

const getTagAttribute = (doc: Document, selector: string, attr: string): string => {
  const element = doc.querySelector(selector);
  return element ? element.getAttribute(attr) || "" : "";
};

const getCategory = (doc: Document): string[] => {
  const categories = Array.from(doc.querySelectorAll("channel > itunes\\:category"));
  return categories.map(cat => cat.getAttribute("text") || "");
};

const getEpisodes = (doc: Document): any[] => {
  const items = Array.from(doc.querySelectorAll("item"));
  return items.map(item => ({
    title: getElementContent(item, "title"),
    pubDate: getElementContent(item, "pubDate"),
    duration: getElementContent(item, "itunes\\:duration"),
    explicit: getElementContent(item, "itunes\\:explicit"),
    hasEnclosure: !!item.querySelector("enclosure"),
    enclosureUrl: item.querySelector("enclosure")?.getAttribute("url") || "",
    enclosureType: item.querySelector("enclosure")?.getAttribute("type") || "",
  }));
};

const getElementContent = (parent: Element, selector: string): string => {
  const element = parent.querySelector(selector);
  return element ? element.textContent || "" : "";
};

const validateRequirements = (doc: Document): any[] => {
  const issues: any[] = [];
  
  // Check for required channel elements
  const requiredChannelElements = [
    { selector: "channel > title", name: "Podcast Title" },
    { selector: "channel > description", name: "Podcast Description" },
    { selector: "channel > itunes\\:image", name: "Podcast Cover Art" },
    { selector: "channel > language", name: "Language" },
    { selector: "channel > itunes\\:category", name: "Category" },
    { selector: "channel > itunes\\:explicit", name: "Explicit Rating" },
    { selector: "channel > itunes\\:author", name: "Author" },
    { selector: "channel > link", name: "Website Link" }
  ];
  
  requiredChannelElements.forEach(el => {
    if (!doc.querySelector(el.selector)) {
      issues.push({
        severity: "error",
        message: `Missing required element: ${el.name}`,
        recommendation: `Add the <${el.selector.split(" > ")[1]}> element to your feed.`
      });
    }
  });
  
  // Check for owner information
  if (!doc.querySelector("channel > itunes\\:owner > itunes\\:name") || 
      !doc.querySelector("channel > itunes\\:owner > itunes\\:email")) {
    issues.push({
      severity: "warning",
      message: "Missing or incomplete owner information",
      recommendation: "Add complete owner information including name and email."
    });
  }
  
  // Check episodes
  const items = Array.from(doc.querySelectorAll("item"));
  if (items.length === 0) {
    issues.push({
      severity: "error",
      message: "No episodes found in the feed",
      recommendation: "Add at least one episode to your podcast feed."
    });
  } else {
    items.forEach((item, index) => {
      // Check for required episode elements
      if (!item.querySelector("title")) {
        issues.push({
          severity: "error",
          message: `Episode #${index + 1} is missing a title`,
          recommendation: "Add a title for each episode."
        });
      }
      
      if (!item.querySelector("enclosure")) {
        issues.push({
          severity: "error",
          message: `Episode #${index + 1} is missing an audio file (enclosure)`,
          recommendation: "Add an enclosure element with the audio file URL."
        });
      } else {
        const enclosure = item.querySelector("enclosure");
        if (!enclosure?.getAttribute("url")) {
          issues.push({
            severity: "error",
            message: `Episode #${index + 1} has an enclosure without a URL`,
            recommendation: "Add a valid URL to the enclosure element."
          });
        }
        
        if (!enclosure?.getAttribute("type")) {
          issues.push({
            severity: "warning",
            message: `Episode #${index + 1} enclosure is missing MIME type`,
            recommendation: "Specify the MIME type (like audio/mpeg) in the enclosure."
          });
        }
      }
      
      if (!item.querySelector("itunes\\:duration")) {
        issues.push({
          severity: "warning",
          message: `Episode #${index + 1} is missing duration`,
          recommendation: "Add the duration of each episode."
        });
      }
    });
  }
  
  return issues;
};

const generateRecommendations = (doc: Document): any[] => {
  const recommendations: any[] = [];
  
  // Check image dimensions
  const imageHref = getTagAttribute(doc, "channel > itunes\\:image", "href");
  if (imageHref) {
    recommendations.push({
      title: "Cover Art Verification",
      message: "Verify that your cover art is a square image between 1400x1400 and 3000x3000 pixels."
    });
  }
  
  // Check for show notes
  const items = Array.from(doc.querySelectorAll("item"));
  const hasDetailedShowNotes = items.some(item => {
    const description = item.querySelector("description");
    return description && description.textContent && description.textContent.length > 100;
  });
  
  if (!hasDetailedShowNotes) {
    recommendations.push({
      title: "Episode Show Notes",
      message: "Consider adding detailed show notes to your episodes to improve SEO and listener experience."
    });
  }
  
  // Check for episode numbers
  const hasEpisodeNumbers = items.some(item => item.querySelector("itunes\\:episode"));
  if (!hasEpisodeNumbers) {
    recommendations.push({
      title: "Episode Numbers",
      message: "Add <itunes:episode> tags to help platforms properly organize your content."
    });
  }
  
  // Check for season information
  const hasSeasons = items.some(item => item.querySelector("itunes\\:season"));
  if (!hasSeasons) {
    recommendations.push({
      title: "Season Information",
      message: "If your podcast is organized by seasons, consider adding <itunes:season> tags."
    });
  }
  
  return recommendations;
};
