import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-auto py-6 bg-gray-50 border-t">
      <div className="container mx-auto px-4">
        <div className="flex justify-center items-center space-x-4 text-sm text-gray-600">
          <Link to="/about" className="hover:text-gray-900 transition-colors">
            About PodWave Studio Haven
          </Link>
          <span>•</span>
          <Link to="/knowledge-base" className="hover:text-gray-900 transition-colors">
            Knowledge Base
          </Link>
          <span>•</span>
          <span>© 2024 PodWave Studio Haven</span>
        </div>
      </div>
    </footer>
  );
}