
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, FileAudio, Loader2, Music, Info } from "lucide-react";
import { extractAudioMetadata } from "@/components/metadata/AudioMetadataExtractor";
import { MetadataDisplay } from "@/components/metadata/MetadataDisplay";
import { ACCEPTED_FILE_TYPES } from "@/hooks/episode-upload/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  const renderID3SpecificMetadata = () => {
    if (!metadata.rawId3Metadata) return null;
    
    const id3Metadata = metadata.rawId3Metadata;
    const id3Fields = Object.keys(id3Metadata).filter(key => 
      typeof id3Metadata[key] !== 'object' && key !== 'allFrames'
    );
    
    if (id3Fields.length === 0) return null;
    
    return (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Music className="h-5 w-5 text-blue-500" />
          ID3 Metadata
        </h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {id3Fields.map(field => (
            <React.Fragment key={field}>
              <span className="font-medium capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}:</span>
              <span>{String(id3Metadata[field])}</span>
            </React.Fragment>
          ))}
        </div>
        
        {id3Metadata.allFrames && Object.keys(id3Metadata.allFrames).length > 0 && (
          <div className="mt-4">
            <h4 className="text-md font-medium mb-2">All ID3v2 Frames</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {Object.keys(id3Metadata.allFrames).map(frameId => (
                <React.Fragment key={frameId}>
                  <span className="font-medium">{frameId}:</span>
                  <span>{String(id3Metadata.allFrames[frameId])}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    );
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
                  
                  <div className="bg-blue-50 p-4 rounded-md flex items-start">
                    <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-700">
                      <p className="font-medium mb-1">About ID3 Tags</p>
                      <p>ID3 is a metadata container most commonly used in MP3 audio files. It allows information such as the title, artist, album, track number, and other information about the file to be stored in the file itself.</p>
                    </div>
                  </div>
                  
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
                      {renderID3SpecificMetadata() || (
                        <div className="text-center py-8 text-gray-500">
                          <Music className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                          <p>No ID3 metadata found in this file</p>
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="technical" className="space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold">Technical Details</h3>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                          <span className="font-medium">Format:</span>
                          <span>{metadata.fileType || 'Unknown'}</span>
                          
                          <span className="font-medium">File Size:</span>
                          <span>{metadata.fileSize ? (metadata.fileSize / (1024 * 1024)).toFixed(2) + ' MB' : 'Unknown'}</span>
                          
                          <span className="font-medium">Duration:</span>
                          <span>{metadata.duration ? Math.floor(metadata.duration / 60) + ':' + String(metadata.duration % 60).padStart(2, '0') : 'Unknown'}</span>
                          
                          <span className="font-medium">Bit Rate:</span>
                          <span>{metadata.audioBitrate ? metadata.audioBitrate + ' kbps' : 'Unknown'}</span>
                          
                          <span className="font-medium">Sample Rate:</span>
                          <span>{metadata.sampleRate ? (metadata.sampleRate / 1000) + ' kHz' : 'Unknown'}</span>
                          
                          <span className="font-medium">Channels:</span>
                          <span>{metadata.channelMode || 'Unknown'}</span>
                          
                          <span className="font-medium">Encoder:</span>
                          <span>{metadata.encoderSettings || 'Unknown'}</span>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="raw" className="space-y-4">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold mb-2">Raw Metadata</h3>
                          <pre className="bg-gray-50 p-4 rounded-md overflow-auto text-xs max-h-[400px]">
                            {JSON.stringify(metadata, null, 2)}
                          </pre>
                        </div>
                      </div>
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
