
import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ACCEPTED_FILE_TYPES } from "@/hooks/episode-upload/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { MetadataDisplay } from "@/components/metadata/MetadataDisplay";
import { ID3TagsDisplay } from "@/components/metadata/ID3TagsDisplay";
import { TechnicalInfoDisplay } from "@/components/metadata/TechnicalInfoDisplay";
import { RawDataDisplay } from "@/components/metadata/RawDataDisplay";
import { FileUploadSection } from "@/components/metadata/FileUploadSection";
import { FilePreview } from "@/components/metadata/FilePreview";
import { InfoBox } from "@/components/metadata/InfoBox";
import { LoadingIndicator } from "@/components/metadata/LoadingIndicator";

export default function MetadataViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Check if file type is supported
    if (!ACCEPTED_FILE_TYPES.includes(selectedFile.type)) {
      setError(`Unsupported file type: ${selectedFile.type}. Please upload an audio file (MP3, WAV, M4A).`);
      return;
    }

    setFile(selectedFile);
    setIsLoading(true);
    setError(null);

    try {
      const extractedMetadata = await extractAudioMetadata(selectedFile);
      console.log("Extracted metadata:", extractedMetadata);
      setMetadata(extractedMetadata);
      
      // Check if there was an extraction error but we still have basic info
      if (extractedMetadata.error) {
        setError(`Note: ${extractedMetadata.error}`);
      }
    } catch (err) {
      console.error("Error extracting metadata:", err);
      setError("Failed to extract metadata from file. The file may be corrupted or unsupported.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setMetadata({});
    setError(null);
  };

  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Audio Metadata Viewer</h1>
        <p className="mt-2 text-muted-foreground">
          Upload an audio file (MP3, WAV, M4A) to view its ID3 and other metadata
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Audio File Metadata</h2>
            {file && (
              <Button variant="outline" onClick={clearFile}>
                Upload Different File
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!file ? (
            <FileUploadSection 
              isLoading={isLoading}
              error={error}
              onFileSelect={handleFileSelect}
            />
          ) : (
            <div className="space-y-6">
              {isLoading ? (
                <LoadingIndicator />
              ) : (
                <>
                  <FilePreview file={file} />
                  
                  {error && (
                    <InfoBox 
                      title="Metadata Extraction Issue"
                      description={error}
                      variant="warning"
                    />
                  )}
                  
                  {!error && (
                    <InfoBox 
                      title="About ID3 Tags"
                      description="ID3 is a metadata container most commonly used in MP3 audio files. It allows information such as the title, artist, album, track number, and other information about the file to be stored in the file itself."
                    />
                  )}
                  
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid grid-cols-4 mb-4">
                      <TabsTrigger value="basic">Basic Info</TabsTrigger>
                      <TabsTrigger value="id3">ID3 Tags</TabsTrigger>
                      <TabsTrigger value="technical">Technical</TabsTrigger>
                      <TabsTrigger value="raw">Raw Data</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      <MetadataDisplay audioFile={file} metadata={metadata} />
                    </TabsContent>
                    
                    <TabsContent value="id3" className="space-y-4">
                      <ID3TagsDisplay metadata={metadata} />
                    </TabsContent>
                    
                    <TabsContent value="technical" className="space-y-4">
                      <TechnicalInfoDisplay metadata={metadata} />
                    </TabsContent>
                    
                    <TabsContent value="raw" className="space-y-4">
                      <RawDataDisplay metadata={metadata} />
                    </TabsContent>
                  </Tabs>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
