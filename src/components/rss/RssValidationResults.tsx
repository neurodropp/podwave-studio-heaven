
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react";

interface RssValidationResultsProps {
  results: any;
}

export function RssValidationResults({ results }: RssValidationResultsProps) {
  const [selectedTab, setSelectedTab] = useState("overview");
  
  if (!results) return null;
  
  const issueCount = results.issues?.length || 0;
  const errorCount = results.issues?.filter(issue => issue.severity === "error").length || 0;
  const warningCount = results.issues?.filter(issue => issue.severity === "warning").length || 0;
  
  return (
    <div className="mt-8">
      <Tabs defaultValue="overview" onValueChange={setSelectedTab} value={selectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="episodes">
            Episodes ({results.episodes?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="issues">
            Issues ({issueCount})
            {issueCount > 0 && (
              <Badge variant={errorCount > 0 ? "destructive" : "outline"} className="ml-2">
                {errorCount > 0 ? errorCount : warningCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="recommendations">
            Recommendations
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-4">
          <OverviewTab results={results} />
        </TabsContent>
        
        <TabsContent value="episodes" className="mt-4">
          <EpisodesTab episodes={results.episodes || []} />
        </TabsContent>
        
        <TabsContent value="issues" className="mt-4">
          <IssuesTab issues={results.issues || []} />
        </TabsContent>
        
        <TabsContent value="recommendations" className="mt-4">
          <RecommendationsTab recommendations={results.recommendations || []} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab({ results }: { results: any }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Podcast Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem label="Title" value={results.title} />
            <InfoItem label="Author" value={results.author} />
            <InfoItem label="Language" value={results.language} />
            <InfoItem label="Explicit" value={results.explicit === "yes" ? "Yes" : "No"} />
            <InfoItem label="Category" value={Array.isArray(results.category) ? results.category.join(", ") : results.category} />
            <InfoItem label="Episodes" value={String(results.episodes?.length || 0)} />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Ownership Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem label="Owner Name" value={results.ownerName} />
            <InfoItem label="Owner Email" value={results.ownerEmail} />
            <InfoItem label="Website" value={results.link} isLink />
          </div>
        </CardContent>
      </Card>
      
      {results.image && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Cover Art</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <img 
              src={results.image} 
              alt="Podcast Cover" 
              className="max-w-[300px] rounded-lg shadow-md"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "https://placehold.co/300x300/gray/white?text=Image+Not+Found";
              }} 
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function EpisodesTab({ episodes }: { episodes: any[] }) {
  if (episodes.length === 0) {
    return <div className="text-center py-8 text-gray-500">No episodes found in this feed.</div>;
  }
  
  return (
    <div className="space-y-4">
      {episodes.map((episode, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="font-semibold text-lg mb-2">{episode.title || `Untitled Episode #${index + 1}`}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <InfoItem label="Published Date" value={episode.pubDate ? new Date(episode.pubDate).toLocaleDateString() : "N/A"} />
              <InfoItem label="Duration" value={episode.duration || "N/A"} />
              <InfoItem label="Explicit" value={episode.explicit === "yes" ? "Yes" : "No"} />
              <InfoItem label="Audio File" value={episode.hasEnclosure ? "Yes" : "No"} />
              {episode.enclosureUrl && (
                <div className="col-span-2">
                  <span className="font-medium text-gray-700">Audio URL: </span>
                  <a 
                    href={episode.enclosureUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-blue-600 hover:underline break-all text-xs"
                  >
                    {episode.enclosureUrl}
                  </a>
                </div>
              )}
              {episode.enclosureType && (
                <InfoItem label="Audio Type" value={episode.enclosureType} />
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function IssuesTab({ issues }: { issues: any[] }) {
  if (issues.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-md p-6 text-center">
        <CheckCircle className="h-12 w-12 mx-auto text-green-600 mb-2" />
        <h3 className="text-xl font-semibold text-green-800">No issues found!</h3>
        <p className="text-green-700">Your RSS feed looks great and meets all validation requirements.</p>
      </div>
    );
  }
  
  const errors = issues.filter(i => i.severity === "error");
  const warnings = issues.filter(i => i.severity === "warning");
  
  return (
    <div className="space-y-6">
      {errors.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-2 flex items-center">
            <XCircle className="h-5 w-5 mr-2 text-red-600" />
            Errors ({errors.length})
          </h3>
          <div className="space-y-3">
            {errors.map((issue, index) => (
              <Card key={index} className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <p className="font-medium text-red-800">{issue.message}</p>
                  {issue.recommendation && (
                    <p className="text-sm text-red-700 mt-1">
                      Recommendation: {issue.recommendation}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {warnings.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-2 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-amber-600" />
            Warnings ({warnings.length})
          </h3>
          <div className="space-y-3">
            {warnings.map((issue, index) => (
              <Card key={index} className="border-amber-200 bg-amber-50">
                <CardContent className="p-4">
                  <p className="font-medium text-amber-800">{issue.message}</p>
                  {issue.recommendation && (
                    <p className="text-sm text-amber-700 mt-1">
                      Recommendation: {issue.recommendation}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RecommendationsTab({ recommendations }: { recommendations: any[] }) {
  if (recommendations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Info className="h-12 w-12 mx-auto text-blue-500 mb-2" />
        <p>No additional recommendations for this feed.</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {recommendations.map((recommendation, index) => (
        <Card key={index} className="border-blue-100 bg-blue-50">
          <CardContent className="p-4">
            <h4 className="font-medium text-blue-800">{recommendation.title}</h4>
            <p className="text-sm text-blue-700 mt-1">{recommendation.message}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function InfoItem({ label, value, isLink = false }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div>
      <span className="font-medium text-gray-700">{label}: </span>
      {isLink && value ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-words">
          {value}
        </a>
      ) : (
        <span className="text-gray-900">{value || "N/A"}</span>
      )}
    </div>
  );
}
