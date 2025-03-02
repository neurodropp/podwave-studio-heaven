
import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Bug, FileQuestion, Info } from "lucide-react";
import { InfoBox } from "@/components/metadata/InfoBox";

interface RawDataDisplayProps {
  metadata: Record<string, any>;
}

export function RawDataDisplay({ metadata }: RawDataDisplayProps) {
  // Filter out any circular references or functions for display
  const getDisplayableData = (data: any): any => {
    if (data === null || data === undefined) return data;
    
    if (Array.isArray(data)) {
      return data.map(item => getDisplayableData(item));
    }
    
    if (typeof data === 'object' && data !== null) {
      const result: Record<string, any> = {};
      for (const key in data) {
        // Skip functions and internal properties
        if (typeof data[key] !== 'function' && !key.startsWith('_')) {
          try {
            result[key] = getDisplayableData(data[key]);
          } catch (error) {
            // Handle circular references
            result[key] = '[Complex Object]';
          }
        }
      }
      return result;
    }
    
    return data;
  };

  const displayableData = getDisplayableData(metadata);
  
  // Check if there was an error extracting metadata
  const hasError = Boolean(metadata.error);
  const isPartialSuccess = metadata.extractionMethod === 'ManualID3Reader' || 
                          metadata.extractionMethod === 'BasicReader' || 
                          (metadata.extractionSuccess === false && metadata.duration);
  
  return (
    <div className="space-y-4">
      {hasError && (
        <Alert variant="destructive" className="bg-red-50 border-red-200">
          <Bug className="h-4 w-4" />
          <AlertTitle>Metadata Extraction Error</AlertTitle>
          <AlertDescription>
            {metadata.error}
            <p className="mt-2 text-xs">The metadata extractor encountered an error. Basic file information is still available.</p>
          </AlertDescription>
        </Alert>
      )}
      
      {isPartialSuccess && !hasError && (
        <InfoBox
          title="Limited Metadata Available"
          description={`Only basic metadata could be extracted using the ${metadata.extractionMethod} method. The file may use non-standard tags or encoding.`}
          variant="warning"
        />
      )}

      {!hasError && !isPartialSuccess && !metadata.extractionSuccess && (
        <div className="flex items-center p-4 bg-gray-50 rounded-md border border-gray-200">
          <FileQuestion className="h-5 w-5 text-gray-400 mr-2" />
          <p className="text-gray-600">No metadata was found in this file.</p>
        </div>
      )}
      
      {metadata.extractionMethod === 'music-metadata' && (
        <InfoBox
          title="Full Metadata Extraction Successful"
          description="All available metadata was successfully extracted from this file."
          variant="success"
        />
      )}
      
      <div>
        <h3 className="text-lg font-semibold mb-2">Raw Metadata</h3>
        <pre className="bg-gray-50 p-4 rounded-md overflow-auto text-xs max-h-[400px] whitespace-pre-wrap">
          {JSON.stringify(displayableData, null, 2)}
        </pre>
      </div>
      
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-500" />
          Debug Information
        </h3>
        <Textarea 
          readOnly
          className="font-mono text-xs h-32"
          value={`File Type: ${metadata.fileType || 'N/A'}
File Size: ${metadata.fileSize ? (metadata.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'N/A'}
Extraction Method: ${metadata.extractionMethod || 'N/A'}
Extraction Status: ${hasError ? 'Failed' : (isPartialSuccess ? 'Partial' : 'Success')}
ID3 Version: ${metadata.id3Version || 'N/A'}
ID3 Tags Found: ${(metadata.id3v2Tags ? Object.keys(metadata.id3v2Tags).length : 0) + 
                  (metadata.id3v1Tags ? metadata.id3v1Tags.length : 0)}
MP3 Duration: ${metadata.duration ? metadata.duration + ' seconds' : 'Unknown'}
Bitrate: ${metadata.audioBitrate ? metadata.audioBitrate + ' kbps' : 'Unknown'}
Sample Rate: ${metadata.sampleRate ? metadata.sampleRate + ' Hz' : 'Unknown'}
Channel Mode: ${metadata.channelMode || 'Unknown'}
Primary Error: ${metadata.primaryError || 'None'}
`}
        />
      </div>
    </div>
  );
}
