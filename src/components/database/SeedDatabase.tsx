import { Button } from "@/components/ui/button";
import { seedDatabase } from "@/utils/seedDatabase";
import { toast } from "@/components/ui/use-toast";

export const SeedDatabase = () => {
  const handleSeed = async () => {
    try {
      await seedDatabase();
      toast({
        title: "Success",
        description: "Database seeded successfully with dummy data",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to seed database",
        variant: "destructive",
      });
    }
  };

  return (
    <Button onClick={handleSeed}>
      Seed Database
    </Button>
  );
};