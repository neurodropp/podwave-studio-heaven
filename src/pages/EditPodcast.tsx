
import { useParams, useNavigate } from "react-router-dom";
import { EditPodcastForm } from "@/components/podcast/EditPodcastForm";
import { usePodcastForm } from "@/hooks/usePodcastForm";
import { PodcastErrorState } from "@/components/podcast/PodcastErrorState";
import { UUID_REGEX } from "@/lib/utils";
import { BackToDashboard } from "@/components/common/BackToDashboard";

const EditPodcast = () => {
  const params = useParams<Record<string, string | undefined>>();
  const { id: podcastId, publisherSlug, podcastSlug } = params;
  const navigate = useNavigate();
  
  // Determine if we're using legacy route or slug route
  const isLegacyRoute = !!podcastId;
  const isValidPodcastId = podcastId && UUID_REGEX.test(podcastId);
  const useSlugUrls = !!(publisherSlug && podcastSlug);
  
  // If using legacy routes, validate the ID format
  if (isLegacyRoute && !isValidPodcastId) {
    return (
      <PodcastErrorState 
        title="Invalid Podcast ID" 
        message="The provided podcast ID is not in the correct format." 
      />
    );
  }

  // For slug routes, podcastId will be undefined, which is fine
  const { form, onSubmit, isLoading, isSubmitting } = usePodcastForm(podcastId);

  if (isLoading) {
    return <div className="p-8" id="edit-podcast-loading">Loading podcast information...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8" id="edit-podcast-page">
      <div className="max-w-6xl mx-auto" id="edit-podcast-container">
        <BackToDashboard id="edit-podcast-back-btn" />
        
        <div className="mb-8" id="edit-podcast-header">
          <h1 className="text-3xl font-bold">Edit Podcast</h1>
          <p className="text-gray-500">Update your podcast information and settings</p>
        </div>
        
        <EditPodcastForm 
          form={form} 
          onSubmit={onSubmit} 
          isSubmitting={isSubmitting}
          podcastId={form.getValues().id || ''}
        />
      </div>
    </div>
  );
};

export default EditPodcast;
