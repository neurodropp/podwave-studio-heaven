import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-auto py-6 bg-gray-50 border-t">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
            <Link to="/about" className="hover:text-gray-900 transition-colors">
              About
            </Link>
            <span className="hidden sm:inline">•</span>
            <Link to="/knowledge-base" className="hover:text-gray-900 transition-colors">
              Learn
            </Link>
            <span className="hidden sm:inline">•</span>
            <a 
              href="mailto:support@podwave-studio.com" 
              className="hover:text-gray-900 transition-colors"
            >
              Support
            </a>
          </div>
          <div className="text-sm text-gray-600 text-center">
            <span>© 2024 PodWave Studio Haven</span>
            <span className="hidden sm:inline"> - </span>
            <span className="block sm:inline">Developed by <a href="https://www.whytoai.com" target="_blank" rel="noopener noreferrer" className="hover:text-gray-900 transition-colors">Why to AI</a></span>
          </div>
        </div>
      </div>
    </footer>
  );
}