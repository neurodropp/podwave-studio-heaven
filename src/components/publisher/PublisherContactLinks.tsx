import { Card, CardContent } from "@/components/ui/card";
import * as Icons from "lucide-react";
import { ContactLink } from "@/types/podcast";

interface PublisherContactLinksProps {
  contactLinks?: ContactLink[];
}

export function PublisherContactLinks({ contactLinks }: PublisherContactLinksProps) {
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

  if (!contactLinks?.length) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Contact Links</h3>
        <div className="space-y-3">
          {contactLinks.map((link) => {
            const Icon = getIconForPlatform(link.type);
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                <Icon className="h-4 w-4" />
                {link.url}
              </a>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}