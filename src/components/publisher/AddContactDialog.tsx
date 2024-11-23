import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import * as Icons from "lucide-react";
import { ContactLink } from "@/types/podcast";

type AddContactDialogProps = {
  onAddContact: (contact: ContactLink) => void;
};

export function AddContactDialog({ onAddContact }: AddContactDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [type, setType] = useState<ContactLink["type"]>("website");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddContact({
      id: uuidv4(),
      type,
      url,
    });
    setUrl("");
    setType("website");
    setOpen(false);
  };

  const platformOptions: ContactLink["type"][] = [
    "website",
    "email",
    "facebook",
    "twitter",
    "instagram",
    "linkedin",
    "youtube",
    "github",
  ];

  const getIconForPlatform = (platform: ContactLink["type"]) => {
    const iconMap: Record<ContactLink["type"], keyof typeof Icons> = {
      website: "Globe",
      email: "Mail",
      facebook: "Facebook",
      twitter: "Twitter",
      instagram: "Instagram",
      linkedin: "Linkedin",
      youtube: "Youtube",
      github: "Github",
    };
    const Icon = Icons[iconMap[platform]];
    return Icon;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Contact Link</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Select
              value={type}
              onValueChange={(value) => setType(value as ContactLink["type"])}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {platformOptions.map((platform) => {
                  const Icon = getIconForPlatform(platform);
                  return (
                    <SelectItem key={platform} value={platform}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span className="capitalize">{platform}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Input
              type="url"
              placeholder="Enter URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit">Add Contact</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}