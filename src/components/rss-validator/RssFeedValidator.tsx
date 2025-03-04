
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { validateRssFeed } from "@/utils/rssValidator";
import { ValidatorResults } from "./ValidatorResults";
import { ValidatorEpisodes } from "./ValidatorEpisodes";
import { ValidatorIssues } from "./ValidatorIssues";
import { ValidatorRecommendations } from "./ValidatorRecommendations";
import { ValidationResult } from "@/types/rssValidator";

export function RssFeedValidator() {
  const [feedUrl, setFeedUrl] = useState<string>("");
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationResults, setValidationResults] = useState<ValidationResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feedUrl) return;

    setIsValidating(true);
    setValidationError(null);
    setValidationResults(null);

    try {
      const results = await validateRssFeed(feedUrl);
      setValidationResults(results);
    } catch (error) {
      console.error("Validation error:", error);
      setValidationError(typeof error === 'string' ? error : "Failed to validate the RSS feed. Please check the URL and try again.");
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-8">
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3">
          <Input
            type="url"
            placeholder="Enter podcast RSS feed URL (e.g., https://example.com/feed.xml)"
            value={feedUrl}
            onChange={(e) => setFeedUrl(e.target.value)}
            className="flex-1"
            required
          />
          <Button type="submit" disabled={isValidating || !feedUrl}>
            {isValidating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Validating...
              </>
            ) : (
              "Validate Feed"
            )}
          </Button>
        </form>
      </Card>

      {validationError && (
        <div className="rounded-md bg-red-50 p-4 border border-red-200">
          <p className="text-red-700">{validationError}</p>
        </div>
      )}

      {validationResults && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="episodes">Episodes</TabsTrigger>
            <TabsTrigger value="issues">Issues</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            <ValidatorResults results={validationResults} />
          </TabsContent>
          
          <TabsContent value="episodes" className="space-y-4">
            <ValidatorEpisodes results={validationResults} />
          </TabsContent>
          
          <TabsContent value="issues" className="space-y-4">
            <ValidatorIssues results={validationResults} />
          </TabsContent>
          
          <TabsContent value="recommendations" className="space-y-4">
            <ValidatorRecommendations results={validationResults} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
