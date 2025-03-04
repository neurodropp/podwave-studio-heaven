
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface RssValidatorFormProps {
  onValidate: (url: string) => Promise<void>;
  isValidating: boolean;
  initialUrl?: string;
}

export function RssValidatorForm({ onValidate, isValidating, initialUrl = "" }: RssValidatorFormProps) {
  const [url, setUrl] = useState(initialUrl);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onValidate(url);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <Input
          type="url"
          placeholder="Enter your podcast RSS feed URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1"
          required
        />
        <Button type="submit" disabled={isValidating || !url}>
          {isValidating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Validating
            </>
          ) : (
            "Validate"
          )}
        </Button>
      </div>
      
      <div className="text-sm text-gray-500">
        Example: https://feeds.megaphone.fm/vergecast
      </div>
      
      {initialUrl && (
        <div className="flex mt-2 justify-end">
          <Button type="button" variant="outline" size="sm" onClick={() => onValidate(initialUrl)}>
            Revalidate
          </Button>
        </div>
      )}
    </form>
  );
}
