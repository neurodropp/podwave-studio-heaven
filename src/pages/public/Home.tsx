import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { ArrowRight, Rss, CheckCircle, BarChart, AlertTriangle } from "lucide-react"; 
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <PublicLayout>
      <div className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Create, manage and distribute your podcasts easily
            </h1>
            <p className="mt-6 text-xl text-gray-600">
              PodWave helps you launch and grow your podcast from concept to millions of listeners
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated && (
                <>
                  <Button asChild size="lg" className="text-lg px-8">
                    <Link to="/signup">Get Started</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="text-lg">
                    <Link to="/about">Learn More</Link>
                  </Button>
                </>
              )}
              {isAuthenticated && (
                <Button asChild variant="outline" size="lg" className="text-lg">
                  <Link to="/about">Learn More</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Everything you need to succeed</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Rss className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Publishing</h3>
              <p className="text-gray-600">
                Generate podcast RSS feeds that work perfectly with Apple Podcasts, Spotify, and all major platforms.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <BarChart className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Analytics & Insights</h3>
              <p className="text-gray-600">
                Track downloads, listener engagement, and growth trends with our powerful analytics tools.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">RSS Validation</h3>
              <p className="text-gray-600">
                Ensure your podcast meets all technical requirements with our comprehensive feed validator.
              </p>
              <Button asChild variant="link" className="pl-0 mt-2">
                <Link to="/validate-feed" className="flex items-center">
                  Validate your feed <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* CTA section */}
      <div className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to launch your podcast?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of creators who trust PodWave to power their podcasting journey
          </p>
          {!isAuthenticated && (
            <Button asChild size="lg" variant="secondary">
              <Link to="/signup">Start for free</Link>
            </Button>
          )}
          {isAuthenticated && (
            <Button asChild size="lg" variant="secondary">
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
