
import { ValidationResult } from "@/types/rssValidator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, AlertTriangle } from "lucide-react";

interface ValidatorIssuesProps {
  results: ValidationResult;
}

export function ValidatorIssues({ results }: ValidatorIssuesProps) {
  const sections = [results.basics, results.seo, results.apple, results.psp];
  
  // Get all failures from test sections
  const sectionFailures = sections.flatMap(section => {
    return section.tests
      .filter(test => test.status === 'fail')
      .map(test => ({
        section: section.title,
        description: test.description,
        details: test.details || ''
      }));
  });
  
  // Get all warnings from test sections
  const sectionWarnings = sections.flatMap(section => {
    return section.tests
      .filter(test => test.status === 'warning')
      .map(test => ({
        section: section.title,
        description: test.description,
        details: test.details || ''
      }));
  });
  
  // Get all episode issues
  const episodeIssues = results.episodes.flatMap((episode, index) => {
    return episode.issues.map(issue => ({
      episodeTitle: episode.title,
      episodeIndex: index + 1,
      issue
    }));
  });
  
  const hasFailures = sectionFailures.length > 0;
  const hasWarnings = sectionWarnings.length > 0;
  const hasEpisodeIssues = episodeIssues.length > 0;
  
  if (!hasFailures && !hasWarnings && !hasEpisodeIssues) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="bg-green-50 p-4 rounded-md text-green-800">
            <p className="font-medium flex items-center mb-1">
              <X className="h-5 w-5 mr-2" />
              No issues found!
            </p>
            <p className="text-sm">
              Great job! Your podcast feed passed all tests.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      {hasFailures && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <X className="h-5 w-5 text-red-500 mr-2" />
              Failures ({sectionFailures.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sectionFailures.map((failure, i) => (
                <div key={i} className="border-l-4 border-red-500 pl-4 py-1">
                  <p className="text-sm text-gray-500">{failure.section}</p>
                  <p className="font-medium">{failure.description}</p>
                  <p className="text-sm mt-1">{failure.details}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {hasWarnings && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
              Warnings ({sectionWarnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sectionWarnings.map((warning, i) => (
                <div key={i} className="border-l-4 border-yellow-500 pl-4 py-1">
                  <p className="text-sm text-gray-500">{warning.section}</p>
                  <p className="font-medium">{warning.description}</p>
                  <p className="text-sm mt-1">{warning.details}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {hasEpisodeIssues && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <X className="h-5 w-5 text-red-500 mr-2" />
              Episode Issues ({episodeIssues.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {episodeIssues.map((issue, i) => (
                <div key={i} className="border-l-4 border-red-500 pl-4 py-1">
                  <p className="text-sm text-gray-500">
                    Episode {issue.episodeIndex}: {issue.episodeTitle}
                  </p>
                  <p className="font-medium">{issue.issue}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
