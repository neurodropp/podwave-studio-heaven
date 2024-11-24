import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export function CleanDatabase() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCleanDatabase = async () => {
    try {
      setIsLoading(true);
      
      // Delete in reverse order of dependencies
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
        description: "Database cleaned successfully!",
      });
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

  return (
    <div>
      <h3 className="text-xl mb-2">Clean Database</h3>
      <p className="text-gray-600 mb-4">
        Click the button below to remove all publishers, podcasts, and episodes from the database.
        This action cannot be undone.
      </p>
      <Button 
        variant="destructive"
        onClick={handleCleanDatabase}
        disabled={isLoading}
      >
        {isLoading ? "Cleaning..." : "Clean Database"}
      </Button>
    </div>
  );
}