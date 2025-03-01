import { LeftNavBar } from "@/components/layout/LeftNavBar";

const About = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <LeftNavBar />
      <div className="flex-1 ml-16 p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">About PodWave Studio Haven</h1>
          
          <div className="prose prose-gray max-w-none">
            <p className="text-gray-600 mb-4">
              PodWave Studio Haven is your all-in-one podcast management platform, designed to help creators focus on what they do best - creating amazing content.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Our Mission</h2>
            <p className="text-gray-600 mb-4">
              We believe in empowering podcast creators with powerful tools to manage, analyze, and grow their podcasts. Our platform provides everything you need to succeed in the podcasting world.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Features</h2>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
              <li>Comprehensive podcast management</li>
              <li>Detailed analytics and insights</li>
              <li>Episode scheduling and publishing</li>
              <li>Audience engagement tools</li>
              <li>Multi-platform distribution</li>
            </ul>
            
            <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Contact</h2>
            <p className="text-gray-600">
              For support or inquiries, reach out to us at support@podwave-studio.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
