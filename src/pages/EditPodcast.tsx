import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { EditPodcastForm } from "@/components/podcast/EditPodcastForm";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { UUID_REGEX } from "@/lib/utils";

const EditPodcast = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isValidUUID = UUID_REGEX.test(id || '');
  
  const {
    form,
    onSubmit,
    isLoading,
    isSubmitting
  } = usePodcastForm(id);

  if (!isValidUUID) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-lg border bg-destructive/10 p-6 text-destructive">
            <h2 className="text-xl font-semibold">Invalid Podcast ID</h2>
            <p className="mt-2">The provided podcast ID is not in the correct format.</p>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="mt-4"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/podcast/${id}`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Podcast
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Podcast</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your podcast details below
          </p>
        </div>

        <EditPodcastForm
          form={form}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
          podcastId={id || ''}
        />
      </div>
    </div>
  );
};

export default EditPodcast;