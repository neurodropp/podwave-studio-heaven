
import { ReactNode } from "react";

interface PodcastFormSectionProps {
  title: string;
  description: string;
  children: ReactNode;
  id?: string;
}

export const PodcastFormSection = ({ 
  title, 
  description, 
  children,
  id = `podcast-section-${title.toLowerCase().replace(/\s+/g, '-')}` 
}: PodcastFormSectionProps) => {
  return (
    <div className="rounded-lg border bg-card p-6" id={id}>
      <div className="mb-6" id={`${id}-header`}>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      {children}
    </div>
  );
};
