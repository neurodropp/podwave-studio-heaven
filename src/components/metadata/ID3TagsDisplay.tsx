
import React from 'react';
import { Music } from "lucide-react";

interface ID3TagsDisplayProps {
  metadata: Record<string, any>;
}

export function ID3TagsDisplay({ metadata }: ID3TagsDisplayProps) {
  const id3v2Tags = metadata.id3v2Tags;
  
  if (!id3v2Tags || Object.keys(id3v2Tags).length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Music className="h-12 w-12 mx-auto text-gray-300 mb-2" />
        <p>No ID3 metadata found in this file</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Music className="h-5 w-5 text-blue-500" />
        ID3v2 Tags
      </h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {Object.entries(id3v2Tags).map(([key, value]) => (
          <React.Fragment key={key}>
            <span className="font-medium">{key}:</span>
            <span>
              {typeof value === 'object' 
                ? 'Complex data (see raw view)' 
                : String(value)}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
