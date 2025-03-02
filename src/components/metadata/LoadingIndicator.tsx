
import React from 'react';
import { Loader2 } from "lucide-react";

interface LoadingIndicatorProps {
  message?: string;
}

export function LoadingIndicator({ message = "Extracting metadata..." }: LoadingIndicatorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <Loader2 className="h-8 w-8 text-primary animate-spin" />
      <p className="mt-2 text-sm text-gray-500">{message}</p>
      <p className="text-xs text-gray-400 mt-1">This may take a moment for large files</p>
    </div>
  );
}
