
import React from 'react';
import { BasicInfoDisplay } from './BasicInfoDisplay';
import { FileInfoDisplay } from './FileInfoDisplay';
import { AdditionalInfoDisplay } from './AdditionalInfoDisplay';

interface MetadataDisplayProps {
  audioFile: File;
  metadata: Record<string, any>;
}

export function MetadataDisplay({ audioFile, metadata }: MetadataDisplayProps) {
  return (
    <div className="space-y-6">
      <BasicInfoDisplay metadata={metadata} />
      <FileInfoDisplay audioFile={audioFile} metadata={metadata} />
      <AdditionalInfoDisplay metadata={metadata} />
    </div>
  );
}
