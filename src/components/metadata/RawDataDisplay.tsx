
import React from 'react';

interface RawDataDisplayProps {
  metadata: Record<string, any>;
}

export function RawDataDisplay({ metadata }: RawDataDisplayProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Raw Metadata</h3>
        <pre className="bg-gray-50 p-4 rounded-md overflow-auto text-xs max-h-[400px]">
          {JSON.stringify(metadata, null, 2)}
        </pre>
      </div>
    </div>
  );
}
