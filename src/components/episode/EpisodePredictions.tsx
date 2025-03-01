
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEpisodePredictions } from "@/hooks/useAdvancedAnalytics";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from "recharts";
import { formatPercentage } from "@/utils/analyticsUtils";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface EpisodePredictionsProps {
  episodeId: string;
}

export function EpisodePredictions({ episodeId }: EpisodePredictionsProps) {
  const { data: predictions = [], isLoading, isError } = useEpisodePredictions(episodeId);
  const [metric, setMetric] = useState<'plays' | 'completion'>('plays');

  if (isLoading) {
    return <div>Loading prediction data...</div>;
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load prediction data. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (predictions.length === 0) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Performance Predictions</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertTitle>No predictions available</AlertTitle>
            <AlertDescription>
              Predictions will be generated automatically as more data becomes available. Check back soon!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Sort predictions by date for the chart
  const sortedData = [...predictions].sort((a, b) => 
    new Date(a.predictionDate).getTime() - new Date(b.predictionDate).getTime()
  ).slice(-14); // Show last 14 days

  // Prepare chart data
  const chartData = sortedData.map(prediction => {
    if (metric === 'plays') {
      return {
        date: new Date(prediction.predictionDate).toLocaleDateString(),
        predicted: prediction.predictedPlays,
        actual: prediction.actualPlays || 0,
        confidence: prediction.confidenceScore * 100
      };
    } else {
      return {
        date: new Date(prediction.predictionDate).toLocaleDateString(),
        predicted: prediction.predictedCompletion,
        confidence: prediction.confidenceScore * 100
      };
    }
  });

  // Calculate averages and accuracy
  const avgPredicted = metric === 'plays' 
    ? sortedData.reduce((sum, item) => sum + item.predictedPlays, 0) / sortedData.length
    : sortedData.reduce((sum, item) => sum + item.predictedCompletion, 0) / sortedData.length;
  
  const playsWithActuals = sortedData.filter(p => p.actualPlays !== undefined);
  let predictionAccuracy = 0;
  
  if (playsWithActuals.length > 0) {
    const accuracySum = playsWithActuals.reduce((sum, item) => {
      const diff = Math.abs(item.predictedPlays - (item.actualPlays || 0));
      const percentDiff = item.predictedPlays > 0 ? (diff / item.predictedPlays) * 100 : 0;
      return sum + (100 - percentDiff); // Higher is better
    }, 0);
    predictionAccuracy = accuracySum / playsWithActuals.length;
  }

  const avgConfidence = sortedData.reduce((sum, item) => sum + item.confidenceScore, 0) / sortedData.length * 100;

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Performance Predictions</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={metric === 'plays' ? 'default' : 'outline'}
              onClick={() => setMetric('plays')}
              size="sm"
            >
              Plays
            </Button>
            <Button
              variant={metric === 'completion' ? 'default' : 'outline'}
              onClick={() => setMetric('completion')}
              size="sm"
            >
              Completion
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">
                {metric === 'plays' 
                  ? Math.round(avgPredicted).toLocaleString() 
                  : formatPercentage(avgPredicted)
                }
              </div>
              <div className="text-sm text-gray-500">Avg. Predicted {metric === 'plays' ? 'Plays' : 'Completion'}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{formatPercentage(avgConfidence)}</div>
              <div className="text-sm text-gray-500">Avg. Confidence</div>
            </CardContent>
          </Card>
          
          {metric === 'plays' && (
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold">{formatPercentage(predictionAccuracy)}</div>
                <div className="text-sm text-gray-500">Prediction Accuracy</div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis 
                domain={metric === 'completion' ? [0, 100] : [0, 'auto']} 
                tickFormatter={metric === 'completion' ? (value) => `${value}%` : undefined}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  name === 'confidence' 
                    ? `${value.toFixed(1)}%` 
                    : metric === 'completion' 
                      ? `${value.toFixed(1)}%` 
                      : value.toLocaleString(),
                  name.charAt(0).toUpperCase() + name.slice(1)
                ]}
              />
              <Legend />
              <Bar dataKey="predicted" fill="#8884d8" name="Predicted" />
              {metric === 'plays' && <Bar dataKey="actual" fill="#82ca9d" name="Actual" />}
              <ReferenceLine y={avgPredicted} stroke="red" strokeDasharray="3 3">
                <Label value="Average" position="insideBottomRight" />
              </ReferenceLine>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
