import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";
import * as Icons from "lucide-react";
import { ContactLink } from "@/types/podcast";

type ContactLinksListProps = {
  contactLinks?: ContactLink[];
  onRemoveContact: (id: string) => void;
  onEditContact: (contact: ContactLink) => void;
};

export function ContactLinksList({ 
  contactLinks, 
  onRemoveContact,
  onEditContact 
}: ContactLinksListProps) {
  const getIconForPlatform = (platform: string) => {
    const iconMap: Record<string, any> = {
      website: Icons.Globe,
      email: Icons.Mail,
      facebook: Icons.Facebook,
      twitter: Icons.Twitter,
      instagram: Icons.Instagram,
      linkedin: Icons.Linkedin,
      youtube: Icons.Youtube,
      github: Icons.Github,
    };
    const Icon = iconMap[platform] || Icons.Link;
    return Icon;
  };

  return (
    <div className="space-y-2">
      {contactLinks?.map((link) => {
        const Icon = getIconForPlatform(link.type);
        return (
          <div
            key={link.id}
            className="flex items-center justify-between p-3 border rounded-md"
          >
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4" />
              <span className="text-sm">{link.url}</span>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onEditContact(link)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onRemoveContact(link.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}