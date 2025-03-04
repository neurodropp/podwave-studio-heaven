
import { Badge } from "@/components/ui/badge";
import { ValidationResult, TestResult } from "@/types/rssValidator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, AlertTriangle, CheckCircle, X } from "lucide-react";

interface ValidatorResultsProps {
  results: ValidationResult;
}

export function ValidatorResults({ results }: ValidatorResultsProps) {
  const sections = [results.basics, results.seo, results.apple, results.psp];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PodcastInfoCard title="Podcast Info" results={results} />
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Tests Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Tests:</span>
                <span className="font-medium">
                  {sections.reduce((total, section) => total + section.tests.length, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Passed:</span>
                <span className="font-medium text-green-600">
                  {sections.reduce((total, section) => {
                    return total + section.tests.filter(test => test.status === 'pass').length;
                  }, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Failed:</span>
                <span className="font-medium text-red-600">{results.issueCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Warnings:</span>
                <span className="font-medium text-yellow-600">{results.warningCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Episodes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Episodes:</span>
                <span className="font-medium">{results.episodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span>With Issues:</span>
                <span className="font-medium text-red-600">
                  {results.episodes.filter(episode => episode.issues.length > 0).length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total:</span>
                <span className="font-medium">{results.recommendations.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {sections.map((section, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {section.tests.map((test, testIndex) => (
                <TestResultItem key={testIndex} test={test} />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PodcastInfoCard({ title, results }: { title: string; results: ValidationResult }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Title</p>
            <p className="text-sm">{results.title}</p>
          </div>
          {results.author && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Author</p>
              <p className="text-sm">{results.author}</p>
            </div>
          )}
          {results.language && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Language</p>
              <p className="text-sm">{results.language}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function TestResultItem({ test }: { test: TestResult }) {
  const statusIcons = {
    pass: <CheckCircle className="h-5 w-5 text-green-500" />,
    fail: <X className="h-5 w-5 text-red-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />
  };

  const statusBadges = {
    pass: <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Pass</Badge>,
    fail: <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Fail</Badge>,
    warning: <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warning</Badge>
  };

  return (
    <div className="border rounded-md p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{statusIcons[test.status]}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">{test.description}</h3>
            {statusBadges[test.status]}
          </div>
          {test.details && <p className="text-sm text-gray-600">{test.details}</p>}
        </div>
      </div>
    </div>
  );
}
