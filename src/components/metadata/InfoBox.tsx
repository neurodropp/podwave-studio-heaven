
import React from 'react';
import { Info } from "lucide-react";

interface InfoBoxProps {
  title: string;
  description: string;
}

export function InfoBox({ title, description }: InfoBoxProps) {
  return (
    <div className="bg-blue-50 p-4 rounded-md flex items-start">
      <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-blue-700">
        <p className="font-medium mb-1">{title}</p>
        <p>{description}</p>
      </div>
    </div>
  );
}
