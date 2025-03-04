
import { ValidationResult, EpisodeValidation } from "@/types/rssValidator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatFileSize } from "@/lib/utils";
import { AlertTriangle, CheckCircle } from "lucide-react";

interface ValidatorEpisodesProps {
  results: ValidationResult;
}

export function ValidatorEpisodes({ results }: ValidatorEpisodesProps) {
  const { episodes } = results;
  
  if (episodes.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p>No episodes found in this feed.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Episodes ({episodes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {episodes.map((episode, index) => (
              <EpisodeCard key={index} episode={episode} index={index} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function EpisodeCard({ episode, index }: { episode: EpisodeValidation; index: number }) {
  const hasIssues = episode.issues.length > 0;
  
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium">Episode {index + 1}: {episode.title}</h3>
            {hasIssues ? (
              <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                {episode.issues.length} {episode.issues.length === 1 ? 'Issue' : 'Issues'}
              </Badge>
            ) : (
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Valid</Badge>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">Published: {episode.pubDate}</p>
        </div>
        <div className="text-right">
          {episode.hasImage ? (
            <div className="flex items-center text-green-600 text-sm">
              <CheckCircle className="h-4 w-4 mr-1" /> Has image
            </div>
          ) : (
            <div className="flex items-center text-red-600 text-sm">
              <AlertTriangle className="h-4 w-4 mr-1" /> No image
            </div>
          )}
          {episode.duration && (
            <p className="text-sm text-gray-500 mt-1">Duration: {episode.duration}</p>
          )}
        </div>
      </div>
      
      <div className="text-sm">
        <p>
          <span className="font-medium">Media:</span>{' '}
          <a 
            href={episode.audioUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline truncate inline-block max-w-md"
          >
            {episode.audioUrl.split('/').pop()}
          </a>
          {episode.fileSize && (
            <span className="ml-2 text-gray-500">({formatFileSize(episode.fileSize)})</span>
          )}
          {episode.fileType && (
            <span className="ml-2 text-gray-500">{episode.fileType}</span>
          )}
        </p>
      </div>
      
      {hasIssues && (
        <div className="mt-3 bg-red-50 p-3 rounded-md">
          <p className="font-medium text-sm text-red-800 mb-1">Issues:</p>
          <ul className="list-disc list-inside text-sm text-red-700">
            {episode.issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
