import { Card, CardContent } from "@/components/ui/card";

interface PodcastAdditionalInfoProps {
  author: string;
  category: string;
  language: string;
  explicit: boolean;
  copyright?: string;
  website?: string;
}

export const PodcastAdditionalInfo = ({
  author,
  category,
  language,
  explicit,
  copyright,
  website
}: PodcastAdditionalInfoProps) => {
  return (
    <div className="mt-8 mb-8">
      <h2 className="text-2xl font-semibold mb-4">Additional Information</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-500">Author</div>
            <div className="font-medium mt-1">{author}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-500">Category</div>
            <div className="font-medium mt-1">{category}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-500">Language</div>
            <div className="font-medium mt-1">{language}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-500">Content Rating</div>
            <div className="font-medium mt-1">{explicit ? 'Explicit' : 'Clean'}</div>
          </CardContent>
        </Card>
        {copyright && (
          <Card>
            <CardContent className="p-6">
              <div className="text-sm text-gray-500">Copyright</div>
              <div className="font-medium mt-1">{copyright}</div>
            </CardContent>
          </Card>
        )}
        {website && (
          <Card>
            <CardContent className="p-6">
              <div className="text-sm text-gray-500">Website</div>
              <div className="font-medium mt-1">
                <a 
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800"
                >
                  {website}
                </a>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};