import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

const KnowledgeBase = () => {
  const [activeSection, setActiveSection] = useState("getting-started");

  const sections = {
    "getting-started": {
      title: "Getting Started",
      content: [
        {
          title: "Introduction",
          text: "Welcome to PodWave Studio Heaven! This guide will help you make the most of our podcast management platform."
        },
        {
          title: "Creating Your First Podcast",
          steps: [
            "Navigate to the dashboard and click 'New Podcast'",
            "Fill in your podcast details including title, description, and category",
            "Upload your podcast artwork",
            "Save your podcast settings"
          ]
        }
      ]
    },
    "local-setup": {
      title: "Local Development Setup",
      content: [
        {
          title: "Prerequisites",
          steps: [
            "Install Node.js (LTS version recommended)",
            "Install Docker Desktop",
            "Install Git",
            "Install Supabase CLI: npm install -g supabase"
          ]
        },
        {
          title: "Database Setup",
          steps: [
            "Clone the repository: git clone <repository-url>",
            "Navigate to project directory: cd <project-name>",
            "Initialize Supabase: supabase init",
            "Start local Supabase: supabase start",
            "The local database will be available at http://localhost:54321",
            "Database credentials will be shown in the terminal"
          ]
        },
        {
          title: "Application Setup",
          steps: [
            "Install dependencies: npm install",
            "Copy .env.example to .env",
            "Update .env with local Supabase credentials",
            "Start development server: npm run dev",
            "Access the application at http://localhost:5173"
          ]
        }
      ]
    },
    "staging-deployment": {
      title: "Staging Deployment",
      content: [
        {
          title: "Cloud Infrastructure Setup",
          steps: [
            "Create a Supabase cloud project at supabase.com",
            "Note down the project URL and anon key",
            "Create a hosting account (e.g., Netlify, Vercel)",
            "Connect your Git repository to the hosting platform"
          ]
        },
        {
          title: "Environment Configuration",
          steps: [
            "Set VITE_SUPABASE_URL in hosting platform",
            "Set VITE_SUPABASE_ANON_KEY in hosting platform",
            "Configure build command: npm run build",
            "Set output directory: dist"
          ]
        },
        {
          title: "Database Migration",
          steps: [
            "Install Supabase CLI locally",
            "Link to your Supabase project: supabase link --project-ref <ref>",
            "Generate migration: supabase db diff -f <migration-name>",
            "Apply migration: supabase db push"
          ]
        }
      ]
    },
    "managing-episodes": {
      title: "Managing Episodes",
      content: [
        {
          title: "Episode Creation",
          steps: [
            "Click on your podcast to view episodes",
            "Use 'New Episode' to create episodes",
            "Upload audio files and add episode details",
            "Schedule publication dates"
          ]
        }
      ]
    },
    "analytics": {
      title: "Analytics & Growth",
      content: [
        {
          title: "Understanding Your Audience",
          text: "Track your podcast's performance through our analytics dashboard. Monitor listener engagement, download statistics, and audience demographics to grow your podcast."
        }
      ]
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="w-64 min-h-screen bg-white border-r border-gray-200 p-4">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Contents</h2>
          <ScrollArea className="h-[calc(100vh-8rem)]">
            <nav className="space-y-2">
              {Object.entries(sections).map(([key, section]) => (
                <Button
                  key={key}
                  variant={activeSection === key ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveSection(key)}
                >
                  <ChevronRight className="mr-2 h-4 w-4" />
                  {section.title}
                </Button>
              ))}
            </nav>
          </ScrollArea>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">
              {sections[activeSection as keyof typeof sections].title}
            </h1>

            <div className="space-y-8">
              {sections[activeSection as keyof typeof sections].content.map((item, index) => (
                <section key={index} className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                    {item.title}
                  </h2>
                  <div className="prose prose-gray max-w-none">
                    {item.text && (
                      <p className="text-gray-600 mb-4">{item.text}</p>
                    )}
                    {item.steps && (
                      <ol className="list-decimal list-inside space-y-2 text-gray-600">
                        {item.steps.map((step, stepIndex) => (
                          <li key={stepIndex}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBase;