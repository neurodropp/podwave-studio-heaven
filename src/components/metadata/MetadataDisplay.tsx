
import { Separator } from "@/components/ui/separator";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger
} from "@/components/ui/accordion";
import { formatDuration } from "@/utils/dateFilters";
import { formatFileSize } from "@/lib/utils";

interface MetadataDisplayProps {
  audioFile: File;
  metadata: Record<string, any>;
}

export function MetadataDisplay({ audioFile, metadata }: MetadataDisplayProps) {
  // Group metadata into categories
  const basicMetadata = {
    title: metadata.title,
    artist: metadata.artist,
    album: metadata.album,
    year: metadata.year,
    genre: metadata.genre,
    trackNumber: metadata.trackNumber,
    totalTracks: metadata.totalTracks,
    composer: metadata.composer,
    publisher: metadata.publisher,
  };

  const technicalMetadata = {
    duration: metadata.duration ? formatDuration(metadata.duration) : undefined,
    fileSize: formatFileSize(audioFile.size),
    fileType: audioFile.type,
    audioBitrate: metadata.audioBitrate ? `${metadata.audioBitrate} kbps` : undefined,
    sampleRate: metadata.sampleRate ? `${metadata.sampleRate / 1000} kHz` : undefined,
    channelMode: metadata.channelMode,
    encodedBy: metadata.encodedBy,
    encoderSettings: metadata.encoderSettings,
  };

  const dateMetadata = {
    publishDate: metadata.publishDate ? new Date(metadata.publishDate).toLocaleString() : undefined,
    createDate: metadata.createDate ? new Date(metadata.createDate).toLocaleString() : undefined,
    modifyDate: metadata.modifyDate ? new Date(metadata.modifyDate).toLocaleString() : undefined,
  };

  const otherMetadata = {
    comment: metadata.comment,
    bpm: metadata.bpm,
    rights: metadata.rights,
  };

  // Format data for display
  const formatMetadataCategory = (category: Record<string, any>) => {
    return Object.entries(category)
      .filter(([_, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => ({
        key: key
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, str => str.toUpperCase()),
        value: value
      }));
  };

  const formattedBasicMetadata = formatMetadataCategory(basicMetadata);
  const formattedTechnicalMetadata = formatMetadataCategory(technicalMetadata);
  const formattedDateMetadata = formatMetadataCategory(dateMetadata);
  const formattedOtherMetadata = formatMetadataCategory(otherMetadata);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-3">Metadata Overview</h3>
        <Accordion type="multiple" defaultValue={["basic", "technical", "dates", "other"]}>
          {formattedBasicMetadata.length > 0 && (
            <AccordionItem value="basic">
              <AccordionTrigger>Basic Information</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {formattedBasicMetadata.map(({ key, value }) => (
                    <div key={key} className="grid grid-cols-2">
                      <dt className="font-medium text-gray-600">{key}:</dt>
                      <dd className="text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          )}

          {formattedTechnicalMetadata.length > 0 && (
            <AccordionItem value="technical">
              <AccordionTrigger>Technical Details</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {formattedTechnicalMetadata.map(({ key, value }) => (
                    <div key={key} className="grid grid-cols-2">
                      <dt className="font-medium text-gray-600">{key}:</dt>
                      <dd className="text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          )}

          {formattedDateMetadata.length > 0 && (
            <AccordionItem value="dates">
              <AccordionTrigger>Date Information</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {formattedDateMetadata.map(({ key, value }) => (
                    <div key={key} className="grid grid-cols-2">
                      <dt className="font-medium text-gray-600">{key}:</dt>
                      <dd className="text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          )}

          {formattedOtherMetadata.length > 0 && (
            <AccordionItem value="other">
              <AccordionTrigger>Additional Metadata</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {formattedOtherMetadata.map(({ key, value }) => (
                    <div key={key} className="grid grid-cols-2">
                      <dt className="font-medium text-gray-600">{key}:</dt>
                      <dd className="text-gray-900">{value instanceof Object ? JSON.stringify(value) : value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </div>

      {/* Display raw metadata if available */}
      <Accordion type="single" collapsible>
        <AccordionItem value="raw">
          <AccordionTrigger>Raw Metadata</AccordionTrigger>
          <AccordionContent>
            <div className="bg-gray-100 p-4 rounded-md overflow-auto max-h-96">
              <pre className="text-xs">{JSON.stringify(metadata, null, 2)}</pre>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
