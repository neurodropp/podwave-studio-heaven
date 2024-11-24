import { Card, CardContent } from "@/components/ui/card";
import { Globe, Mail, Link } from "lucide-react";

interface PublisherContactInfoProps {
  email?: string;
  website?: string;
  contactLinks?: Array<{
    id: string;
    type: string;
    url: string;
  }>;
  getIconForPlatform: (platform: string) => typeof Link;
}

export function PublisherContactInfo({ 
  email, 
  website, 
  contactLinks, 
  getIconForPlatform 
}: PublisherContactInfoProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-gray-900">Contact</h3>
        <div className="mt-4 space-y-3">
          {email && (
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2 text-blue-600 hover:underline"
            >
              <Mail className="h-4 w-4" />
              {email}
            </a>
          )}
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-blue-600 hover:underline"
            >
              <Globe className="h-4 w-4" />
              {website}
            </a>
          )}
          {contactLinks?.map((link) => {
            const IconComponent = getIconForPlatform(link.type);
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                <IconComponent className="h-4 w-4" />
                {link.url}
              </a>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}