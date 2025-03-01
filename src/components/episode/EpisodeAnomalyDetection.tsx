
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEpisodeAnomalies } from "@/hooks/useAdvancedAnalytics";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon, AlertCircleIcon, TrendingUpIcon, TrendingDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface EpisodeAnomalyDetectionProps {
  episodeId: string;
}

export function EpisodeAnomalyDetection({ episodeId }: EpisodeAnomalyDetectionProps) {
  const { data: anomalies = [], isLoading, isError } = useEpisodeAnomalies(episodeId);

  if (isLoading) {
    return <div>Loading anomaly data...</div>;
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load anomaly data. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (anomalies.length === 0) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Anomaly Detection</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>No anomalies detected</AlertTitle>
            <AlertDescription>
              No significant variations in your episode performance have been detected. This is generally good news!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Sort anomalies by date (newest first) and severity
  const sortedAnomalies = [...anomalies].sort((a, b) => {
    const dateComparison = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateComparison !== 0) return dateComparison;
    
    const severityRank = { 'critical': 0, 'high': 1, 'medium': 2, 'low': 3 };
    return severityRank[a.severity] - severityRank[b.severity];
  });

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'bg-red-600 hover:bg-red-700';
      case 'high': return 'bg-orange-500 hover:bg-orange-600';
      case 'medium': return 'bg-amber-500 hover:bg-amber-600';
      case 'low': return 'bg-blue-500 hover:bg-blue-600';
      default: return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  const formatMetricName = (name: string): string => {
    return name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Anomaly Detection</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedAnomalies.map((anomaly, index) => (
            <Card key={index} className="border-l-4" style={{ 
              borderLeftColor: anomaly.isPositive ? '#10b981' : '#ef4444' 
            }}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold flex items-center gap-2">
                      {anomaly.isPositive ? (
                        <TrendingUpIcon className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDownIcon className="h-4 w-4 text-red-500" />
                      )}
                      {formatMetricName(anomaly.metricName)}
                      <Badge className={getSeverityColor(anomaly.severity)}>
                        {anomaly.severity.toUpperCase()}
                      </Badge>
                    </p>
                    <p className="text-sm text-gray-500 mb-2">
                      {new Date(anomaly.date).toLocaleDateString()} - 
                      {anomaly.isPositive ? ' Positive' : ' Negative'} deviation of {' '}
                      {anomaly.deviationPercentage.toFixed(1)}%
                    </p>
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-500">Expected</p>
                        <p className="font-semibold">{anomaly.expectedValue.toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Actual</p>
                        <p className="font-semibold" style={{ 
                          color: anomaly.isPositive ? '#10b981' : '#ef4444' 
                        }}>
                          {anomaly.actualValue.toFixed(1)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-4xl opacity-75" style={{ 
                    color: anomaly.isPositive ? '#10b981' : '#ef4444' 
                  }}>
                    {anomaly.isPositive ? '+' : '-'}{anomaly.deviationPercentage.toFixed(0)}%
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
