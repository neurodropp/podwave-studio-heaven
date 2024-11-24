const KnowledgeBase = () => {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Learn PodWave</h1>
      
      <div className="space-y-8 max-w-4xl">
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Getting Started</h2>
          <div className="prose prose-gray max-w-none space-y-4">
            <p>
              PodWave Studio Haven is your complete podcast management solution. Here's everything you need to know to get started and make the most of our platform.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Publisher Management</h2>
          <div className="prose prose-gray max-w-none space-y-4">
            <h3 className="text-xl font-medium">Creating a Publisher Profile</h3>
            <p>
              Start by creating your publisher profile. This is your podcast network's identity and will be associated with all your podcasts.
            </p>
            <ul className="list-disc pl-6">
              <li>Navigate to the Publisher section</li>
              <li>Click "Create New Publisher"</li>
              <li>Fill in your publisher details including name, description, and contact information</li>
              <li>Upload your publisher logo</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Podcast Management</h2>
          <div className="prose prose-gray max-w-none space-y-4">
            <h3 className="text-xl font-medium">Creating a New Podcast</h3>
            <p>
              Once you have a publisher profile, you can create and manage multiple podcasts.
            </p>
            <ul className="list-disc pl-6">
              <li>Click "New Podcast" from your dashboard</li>
              <li>Fill in the podcast details (title, description, category)</li>
              <li>Upload cover art</li>
              <li>Set podcast metadata (language, explicit rating)</li>
            </ul>

            <h3 className="text-xl font-medium">Managing Episodes</h3>
            <p>
              For each podcast, you can:
            </p>
            <ul className="list-disc pl-6">
              <li>Create new episodes</li>
              <li>Upload audio files</li>
              <li>Add episode descriptions and show notes</li>
              <li>Schedule publication dates</li>
              <li>Track listening statistics</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Analytics & Insights</h2>
          <div className="prose prose-gray max-w-none space-y-4">
            <p>
              Track your podcast's performance with detailed analytics:
            </p>
            <ul className="list-disc pl-6">
              <li>Episode listening statistics</li>
              <li>Audience demographics</li>
              <li>Download trends</li>
              <li>Engagement metrics</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default KnowledgeBase;