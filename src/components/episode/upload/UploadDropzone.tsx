
import { Input } from "@/components/ui/input";
import { Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
  isLoading: boolean;
  value: File | null;
  onFileSelect: (file: File) => void;
}

export function UploadDropzone({ 
  isLoading, 
  value, 
  onFileSelect 
}: UploadDropzoneProps) {
  return (
    <div className="space-y-2">
      <label 
        className={cn(
          "flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors",
          value && "border-primary"
        )}
        htmlFor="audio-upload"
      >
        <div className="text-center">
          {isLoading ? (
            <>
              <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
              <p className="mt-2 text-sm text-gray-500">
                Processing audio file...
              </p>
            </>
          ) : (
            <>
              <Upload className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">
                Upload MP3, WAV, or M4A file (max 200MB)
              </p>
            </>
          )}
        </div>
      </label>

      <Input
        id="audio-upload"
        type="file"
        accept=".mp3,.wav,.m4a"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onFileSelect(file);
          }
        }}
      />
    </div>
  );
}
