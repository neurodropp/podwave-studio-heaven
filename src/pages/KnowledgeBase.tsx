const KnowledgeBase = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">PodWave Studio Heaven Knowledge Base</h1>
        
        <div className="space-y-8">
          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Getting Started</h2>
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-600 mb-4">
                Welcome to PodWave Studio Heaven! This guide will help you make the most of our podcast management platform.
              </p>
              <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3">Creating Your First Podcast</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600">
                <li>Navigate to the dashboard and click "New Podcast"</li>
                <li>Fill in your podcast details including title, description, and category</li>
                <li>Upload your podcast artwork</li>
                <li>Save your podcast settings</li>
              </ol>
              
              <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3">Managing Episodes</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Click on your podcast to view episodes</li>
                <li>Use "New Episode" to create episodes</li>
                <li>Upload audio files and add episode details</li>
                <li>Schedule publication dates</li>
              </ul>
              
              <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3">Analytics and Growth</h3>
              <p className="text-gray-600 mb-4">
                Track your podcast's performance through our analytics dashboard. Monitor listener engagement, download statistics, and audience demographics to grow your podcast.
              </p>
            </div>
          </section>
          
          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Advanced Features</h2>
            <div className="prose prose-gray max-w-none">
              <h3 className="text-xl font-medium text-gray-800 mb-3">Publisher Tools</h3>
              <p className="text-gray-600 mb-4">
                Create a publisher profile to manage multiple podcasts and collaborate with team members. Access advanced analytics and distribution options.
              </p>
              
              <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3">Distribution</h3>
              <p className="text-gray-600 mb-4">
                Automatically distribute your episodes to major podcast platforms. Configure RSS feeds and manage your podcast's presence across different directories.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBase;