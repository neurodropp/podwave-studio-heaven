
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { LeftNavBar } from "@/components/layout/LeftNavBar";

const PublishGuide = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LeftNavBar />
      <div className="flex-1 ml-16 p-8">
        <div className="mx-auto max-w-3xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Publish Your Podcast</h1>
            <p className="mt-1 text-sm text-gray-500">
              Follow the steps below to publish your podcast
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-6 bg-white rounded-lg shadow">
              <p className="text-gray-600">
                The guided publication process will be implemented here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublishGuide;
