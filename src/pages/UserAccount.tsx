import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { UserAccountForm } from "@/components/user/UserAccountForm";
import { ArrowLeft } from "lucide-react";
import { CleanDatabase } from "@/components/database/CleanDatabase";

const UserAccount = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = async (data: any) => {
    // TODO: Implement save functionality
    toast({
      title: "Success",
      description: "Your account information has been updated.",
    });
    setIsEditing(false);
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
          <CleanDatabase />
        </div>
      </Card>
    </div>
  );
};

export default UserAccount;