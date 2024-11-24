import { useState } from "react";
import { cn } from "@/lib/utils";

const KnowledgeBase = () => {
  const [activeSection, setActiveSection] = useState("getting-started");

  const sections = {
    "getting-started": {
      title: "Getting Started",
      content: (
        <>
          <h3 className="text-xl font-medium mb-4">Welcome to PodWave Studio Haven</h3>
          <p className="mb-4">
            PodWave Studio Haven is your complete podcast management solution. This comprehensive guide will help you understand and make the most of our platform.
          </p>
          <h4 className="text-lg font-medium mb-2">Quick Start Guide</h4>
          <ol className="list-decimal pl-6 mb-4 space-y-2">
            <li>Create your account and set up your profile</li>
            <li>Create a publisher profile for your podcast network</li>
            <li>Set up your first podcast show</li>
            <li>Upload and manage episodes</li>
            <li>Track your performance with analytics</li>
          </ol>
        </>
      ),
    },
    "publisher-management": {
      title: "Publisher Management",
      content: (
        <>
          <h3 className="text-xl font-medium mb-4">Creating and Managing Publishers</h3>
          <p className="mb-4">
            A publisher profile represents your podcast network or organization. It's the foundation for managing multiple podcasts under one brand.
          </p>
          <h4 className="text-lg font-medium mb-2">Setting Up a Publisher</h4>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>Navigate to the Publisher section in your dashboard</li>
            <li>Click "Create New Publisher"</li>
            <li>Fill in your publisher details:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Name and description</li>
                <li>Contact information</li>
                <li>Website URL</li>
                <li>Publisher logo (recommended size: 1400x1400px)</li>
              </ul>
            </li>
          </ul>
        </>
      ),
    },
    "podcast-management": {
      title: "Podcast Management",
      content: (
        <>
          <h3 className="text-xl font-medium mb-4">Creating and Managing Podcasts</h3>
          <p className="mb-4">
            Once you have a publisher profile, you can create and manage multiple podcasts. Each podcast can have its own branding, episodes, and analytics.
          </p>
          <h4 className="text-lg font-medium mb-2">Podcast Setup Process</h4>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>Click "New Podcast" from your dashboard</li>
            <li>Fill in the podcast details:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Title and description</li>
                <li>Category selection</li>
                <li>Cover art (recommended size: 3000x3000px)</li>
                <li>Language settings</li>
                <li>Explicit content rating</li>
              </ul>
            </li>
          </ul>
        </>
      ),
    },
    "episode-management": {
      title: "Episode Management",
      content: (
        <>
          <h3 className="text-xl font-medium mb-4">Managing Episodes</h3>
          <p className="mb-4">
            Episodes are the heart of your podcast. Learn how to create, publish, and manage episodes effectively.
          </p>
          <h4 className="text-lg font-medium mb-2">Episode Creation Guide</h4>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>Navigate to your podcast and click "New Episode"</li>
            <li>Upload your audio file (supported formats: MP3, WAV)</li>
            <li>Add episode details:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Title and description</li>
                <li>Show notes</li>
                <li>Publication date</li>
                <li>Episode number and season</li>
                <li>Custom thumbnail (optional)</li>
              </ul>
            </li>
          </ul>
        </>
      ),
    },
    "analytics": {
      title: "Analytics & Insights",
      content: (
        <>
          <h3 className="text-xl font-medium mb-4">Understanding Your Analytics</h3>
          <p className="mb-4">
            Track your podcast's performance with our comprehensive analytics suite.
          </p>
          <h4 className="text-lg font-medium mb-2">Available Metrics</h4>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>Listening Statistics:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Total plays and unique listeners</li>
                <li>Average listening duration</li>
                <li>Drop-off points</li>
              </ul>
            </li>
            <li>Audience Demographics:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Geographic distribution</li>
                <li>Device types</li>
                <li>Listening platforms</li>
              </ul>
            </li>
            <li>Download Analytics:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Total downloads</li>
                <li>Download trends</li>
                <li>Peak download times</li>
              </ul>
            </li>
          </ul>
        </>
      ),
    },
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Learn PodWave</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8">
        {/* Navigation Sidebar */}
        <nav className="space-y-2 md:sticky md:top-8 h-fit bg-gray-50 p-4 rounded-lg">
          {Object.entries(sections).map(([key, section]) => (
            <button
              key={key}
              onClick={() => setActiveSection(key)}
              className={cn(
                "w-full text-left px-4 py-2 rounded-lg transition-colors",
                activeSection === key
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-gray-100"
              )}
            >
              {section.title}
            </button>
          ))}
        </nav>

        {/* Content Area */}
        <div className="prose prose-gray max-w-none bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            {sections[activeSection as keyof typeof sections].title}
          </h2>
          {sections[activeSection as keyof typeof sections].content}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBase;