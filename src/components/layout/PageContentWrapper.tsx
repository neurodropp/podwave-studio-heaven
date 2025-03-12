
import { ReactNode } from "react";

interface PageContentWrapperProps {
  children: ReactNode;
  showSidebar?: boolean;
}

export const PageContentWrapper = ({ children, showSidebar = false }: PageContentWrapperProps) => {
  return (
    <div 
      id="PageContentWrapper" 
      className={`flex-1 flex flex-col min-h-screen p-4 md:p-6 lg:p-8 transition-all duration-300 ${
        showSidebar ? 'md:ml-64 ml-16' : ''
      }`}
    >
      <div id="PageContentInner" className="flex-1 max-w-6xl mx-auto w-full">
        {children}
      </div>
    </div>
  );
};
