
import { Card } from "@/components/ui/card";
import { ReactNode } from "react";

interface EntityLayoutProps {
  children: ReactNode;
  className?: string;
}

export const EntityLayout = ({ children, className = "" }: EntityLayoutProps) => {
  return (
    <div className={`min-h-screen bg-gray-50 p-8 ${className}`}>
      <div className="mx-auto max-w-6xl">
        {children}
      </div>
    </div>
  );
};

interface EntitySectionProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

export const EntitySection = ({ 
  children, 
  title, 
  description,
  className = ""
}: EntitySectionProps) => {
  return (
    <Card className={`backend-card mb-8 ${className}`}>
      {(title || description) && (
        <div className="mb-4">
          {title && <h2 className="text-xl font-semibold">{title}</h2>}
          {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
      )}
      {children}
    </Card>
  );
};

interface EntityGridProps {
  children: ReactNode;
  columns?: number;
  className?: string;
}

export const EntityGrid = ({ 
  children, 
  columns = 1,
  className = "" 
}: EntityGridProps) => {
  return (
    <div 
      className={`grid gap-6 ${
        columns === 1 
          ? '' 
          : columns === 2 
            ? 'md:grid-cols-2' 
            : 'md:grid-cols-2 lg:grid-cols-3'
      } ${className}`}
    >
      {children}
    </div>
  );
};
