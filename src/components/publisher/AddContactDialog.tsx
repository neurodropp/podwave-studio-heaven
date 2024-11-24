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
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Globe, Mail, Facebook, Twitter, Instagram, Linkedin, Youtube, Github, Plus } from "lucide-react";
import { ContactLink } from "@/types/podcast";
import { useNavigate, useParams } from "react-router-dom";

type AddContactDialogProps = {
  onAddContact: (contact: ContactLink) => void;
  editingContact?: ContactLink;
  onClose?: () => void;
};

export function AddContactDialog({ onAddContact, editingContact, onClose }: AddContactDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [type, setType] = useState<ContactLink["type"]>("website");
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (editingContact) {
      setUrl(editingContact.url);
      setType(editingContact.type);
      setOpen(true);
    }
  }, [editingContact]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddContact({
      id: editingContact?.id || uuidv4(),
      type,
      url,
    });
    setUrl("");
    setType("website");
    setOpen(false);
    onClose?.();
    
    // Navigate back to the publisher edit page
    if (id) {
      navigate(`/publisher/${id}/edit`);
    }
  };

  const handleClose = () => {
    setOpen(false);
    onClose?.();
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
    const iconMap = {
      website: Globe,
      email: Mail,
      facebook: Facebook,
      twitter: Twitter,
      instagram: Instagram,
      linkedin: Linkedin,
      youtube: Youtube,
      github: Github,
    };
    return iconMap[platform];
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {editingContact ? "Edit Contact" : "Add Contact"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingContact ? "Edit Contact Link" : "Add Contact Link"}</DialogTitle>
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
                  const IconComponent = getIconForPlatform(platform);
                  return (
                    <SelectItem key={platform} value={platform}>
                      <div className="flex items-center gap-2">
                        <IconComponent className="h-4 w-4" />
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
            <Button type="submit">{editingContact ? "Save Changes" : "Add Contact"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
