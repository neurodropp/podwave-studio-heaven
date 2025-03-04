
import { ValidationResult } from "@/types/rssValidator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

interface ValidatorRecommendationsProps {
  results: ValidationResult;
}

export function ValidatorRecommendations({ results }: ValidatorRecommendationsProps) {
  const { recommendations } = results;
  
  if (recommendations.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p>No additional recommendations for this feed.</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
          Recommendations ({recommendations.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations.map((recommendation, i) => (
            <div key={i} className="border-l-4 border-yellow-500 pl-4 py-2 bg-yellow-50 rounded-r-md">
              <p>{recommendation}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
