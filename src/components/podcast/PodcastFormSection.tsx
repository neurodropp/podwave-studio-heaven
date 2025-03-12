
import { ReactNode } from "react";

interface PodcastFormSectionProps {
  title: string;
  description: string;
  children: ReactNode;
}

export const PodcastFormSection = ({ title, description, children }: PodcastFormSectionProps) => {
  return (
    <div className="rounded-lg border bg-card p-6 mb-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      {children}
    </div>
  );
};
