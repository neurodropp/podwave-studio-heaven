import { Button } from "@/components/ui/button";
import { Image, Trash2 } from "lucide-react";
import { RefObject } from "react";

interface ImageUploadButtonsProps {
  fileInputRef: RefObject<HTMLInputElement>;
  hasImage: boolean;
  onRemove: () => void;
}

export const ImageUploadButtons = ({ fileInputRef, hasImage, onRemove }: ImageUploadButtonsProps) => {
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2"
      >
        <Image className="h-4 w-4" />
        Add Image
      </Button>
      {hasImage && (
        <Button
          type="button"
          variant="outline"
          onClick={onRemove}
          className="flex items-center gap-2 text-destructive hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
          Remove
        </Button>
      )}
    </div>
  );
};