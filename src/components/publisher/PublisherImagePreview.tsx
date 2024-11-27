import { Image } from "lucide-react";

interface PublisherImagePreviewProps {
  imageUrl: string | null;
  fallbackImage: string;
}

export const PublisherImagePreview = ({ imageUrl, fallbackImage }: PublisherImagePreviewProps) => {
  return (
    <div className="h-32 w-32 overflow-hidden rounded-lg border bg-gray-100">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt="Profile preview"
          className="h-full w-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = fallbackImage;
          }}
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Image className="h-8 w-8 text-gray-400" />
        </div>
      )}
    </div>
  );
};