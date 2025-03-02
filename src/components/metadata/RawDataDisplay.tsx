
import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Bug } from "lucide-react";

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
      
      <div>
        <h3 className="text-lg font-semibold mb-2">Raw Metadata</h3>
        <pre className="bg-gray-50 p-4 rounded-md overflow-auto text-xs max-h-[400px]">
          {JSON.stringify(displayableData, null, 2)}
        </pre>
      </div>
      
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Debug Information</h3>
        <Textarea 
          readOnly
          className="font-mono text-xs h-32"
          value={`File Type: ${metadata.fileType || 'N/A'}
File Size: ${metadata.fileSize ? (metadata.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'N/A'}
Metadata Extraction: ${hasError ? 'Failed' : 'Success'}
Metadata Keys: ${Object.keys(metadata).join(', ')}
Native Format Keys: ${metadata.rawNative ? Object.keys(metadata.rawNative).join(', ') : 'N/A'}
ID3 Tags Found: ${metadata.id3v2Tags ? Object.keys(metadata.id3v2Tags).length : 0}
`}
        />
      </div>
    </div>
  );
}
