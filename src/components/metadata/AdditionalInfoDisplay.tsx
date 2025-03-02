
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";

interface AdditionalInfoDisplayProps {
  metadata: Record<string, any>;
}

export function AdditionalInfoDisplay({ metadata }: AdditionalInfoDisplayProps) {
  if (!metadata.composer && !metadata.copyright && !metadata.publisher) {
    return null;
  }
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <User className="h-5 w-5 text-blue-500" />
          Additional Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {metadata.composer && (
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Composer</div>
              <div className="font-medium">{metadata.composer}</div>
            </div>
          )}
          
          {metadata.publisher && (
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Publisher</div>
              <div className="font-medium">{metadata.publisher}</div>
            </div>
          )}
          
          {metadata.copyright && (
            <div className="space-y-1 col-span-2">
              <div className="text-sm text-gray-500">Copyright</div>
              <div className="font-medium">{metadata.copyright}</div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
