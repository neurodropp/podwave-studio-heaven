import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { UserAccountForm } from "@/components/user/UserAccountForm";
import { ArrowLeft } from "lucide-react";
import { CleanDatabase } from "@/components/database/CleanDatabase";
import { seedDatabase } from "@/utils/seedDatabase";

const UserAccount = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSave = async (data: any) => {
    // TODO: Implement save functionality
    toast({
      title: "Success",
      description: "Your account information has been updated.",
    });
    setIsEditing(false);
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase();
      toast({
        title: "Success",
        description: "Database seeded successfully with random data",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to seed database",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-8 animate-fade-up">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          className="gap-2"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground">
          Manage your account information and preferences
        </p>
      </div>

      <Card className="p-6">
        <UserAccountForm
          isEditing={isEditing}
          onSave={handleSave}
          onEdit={() => setIsEditing(true)}
          onCancel={() => setIsEditing(false)}
        />
      </Card>

      <Card className="p-6">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-red-600">Advanced Settings</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-2">Seed Database</h3>
              <p className="text-sm text-gray-600 mb-4">
                Generate random test data including:
                <ul className="list-disc ml-6 mt-2">
                  <li>2 publishers</li>
                  <li>2 podcasts per publisher</li>
                  <li>6 episodes per podcast</li>
                </ul>
              </p>
              <Button 
                onClick={handleSeedDatabase} 
                disabled={isSeeding}
              >
                {isSeeding ? "Seeding..." : "Seed Database"}
              </Button>
            </div>
            <CleanDatabase />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default UserAccount;