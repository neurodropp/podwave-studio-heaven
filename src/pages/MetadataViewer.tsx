
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, FileAudio, Loader2 } from "lucide-react";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { MetadataDisplay } from "@/components/metadata/MetadataDisplay";
import { ACCEPTED_FILE_TYPES } from "@/hooks/episode-upload/constants";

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
          Upload an audio file (MP3, WAV, M4A) to view its metadata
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
            <div className="space-y-4">
              <label 
                className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors"
                htmlFor="file-upload"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-10 w-10 text-gray-400 animate-spin" />
                    <p className="mt-2 text-sm text-gray-500">Processing audio file...</p>
                  </>
                ) : (
                  <>
                    <FileAudio className="h-10 w-10 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">Click to upload or drag and drop</p>
                    <p className="text-xs text-gray-400">MP3, WAV, M4A (max 200MB)</p>
                  </>
                )}
              </label>
              <Input
                id="file-upload"
                type="file"
                accept=".mp3,.wav,.m4a,.aac"
                className="hidden"
                onChange={handleFileSelect}
              />
              {error && (
                <div className="p-4 text-sm text-red-500 bg-red-50 rounded-md">
                  {error}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  <p className="mt-2 text-sm text-gray-500">Extracting metadata...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
                    <FileAudio className="h-10 w-10 text-gray-500" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type.split('/')[1].toUpperCase()}
                      </p>
                    </div>
                  </div>
                  
                  <MetadataDisplay audioFile={file} metadata={metadata} />
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
