
import React from 'react';
import { Loader2 } from "lucide-react";

export function LoadingIndicator() {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <Loader2 className="h-8 w-8 text-primary animate-spin" />
      <p className="mt-2 text-sm text-gray-500">Extracting metadata...</p>
    </div>
  );
}
