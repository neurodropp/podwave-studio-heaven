
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";

export function CleanDatabase() {
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { toast } = useToast();

  const handleCleanDatabase = async () => {
    try {
      setIsLoading(true);
      
      // First, delete all files from the media storage bucket
      const { data: storagePaths, error: listError } = await supabase
        .storage
        .from('media')
        .list('', {
          limit: 1000,
          offset: 0,
          sortBy: { column: 'name', order: 'asc' },
        });
      
      if (listError) {
        console.error('Error listing files:', listError);
        throw listError;
      }

      // If we have files, delete them recursively
      if (storagePaths && storagePaths.length > 0) {
        await deleteFilesRecursively('');
      }
      
      // Then delete in reverse order of dependencies
      const { error: episodesError } = await supabase
        .from('episodes')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all rows
      
      if (episodesError) throw episodesError;

      const { error: podcastsError } = await supabase
        .from('podcasts')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      
      if (podcastsError) throw podcastsError;

      const { error: publishersError } = await supabase
        .from('publishers')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      
      if (publishersError) throw publishersError;

      toast({
        title: "Success",
        description: "Database and storage files cleaned successfully!",
      });
      setIsConfirmOpen(false);
    } catch (error) {
      console.error('Error cleaning database:', error);
      toast({
        title: "Error",
        description: "Failed to clean database. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Recursive function to delete all files and folders
  const deleteFilesRecursively = async (path: string) => {
    try {
      // List all items in current path
      const { data: items, error: listError } = await supabase
        .storage
        .from('media')
        .list(path, {
          limit: 1000,
          offset: 0,
        });

      if (listError) throw listError;
      if (!items || items.length === 0) return;

      // Separate files and folders
      const files = items.filter(item => !item.id.includes('/'));
      const folders = items.filter(item => item.id.includes('/'));

      // Delete files in current directory
      if (files.length > 0) {
        const filePaths = files.map(file => path ? `${path}/${file.name}` : file.name);
        const { error: deleteError } = await supabase
          .storage
          .from('media')
          .remove(filePaths);

        if (deleteError) {
          console.error('Error deleting files:', deleteError);
        }
      }

      // Recursively delete files in subdirectories
      for (const folder of folders) {
        const folderPath = path ? `${path}/${folder.name}` : folder.name;
        await deleteFilesRecursively(folderPath);
      }
    } catch (error) {
      console.error('Error during recursive file deletion:', error);
      throw error;
    }
  };

  return (
    <div>
      <h3 className="text-xl mb-2">Clean Database</h3>
      <p className="text-gray-600 mb-4">
        Click the button below to remove all publishers, podcasts, episodes, and associated media files from the database.
        This action cannot be undone.
      </p>
      <Button 
        variant="destructive"
        onClick={() => setIsConfirmOpen(true)}
        disabled={isLoading}
      >
        {isLoading ? "Cleaning..." : "Clean Database"}
      </Button>

      <DeleteConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleCleanDatabase}
        title="Clean Database"
        description="Are you sure you want to clean the database? This will permanently delete all publishers, podcasts, episodes, and associated media files. This action cannot be undone."
      />
    </div>
  );
}
