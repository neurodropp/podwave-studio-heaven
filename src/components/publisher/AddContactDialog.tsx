import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactLinkSchema } from "@/types/podcast";
import * as Icons from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const socialPlatforms = [
  { id: "website", label: "Website", icon: Icons.Globe },
  { id: "email", label: "Email", icon: Icons.Mail },
  { id: "facebook", label: "Facebook", icon: Icons.Facebook },
  { id: "twitter", label: "Twitter", icon: Icons.Twitter },
  { id: "instagram", label: "Instagram", icon: Icons.Instagram },
  { id: "linkedin", label: "LinkedIn", icon: Icons.Linkedin },
  { id: "youtube", label: "YouTube", icon: Icons.Youtube },
  { id: "github", label: "GitHub", icon: Icons.Github },
];

type AddContactDialogProps = {
  onAddContact: (contact: { id: string; type: string; url: string }) => void;
};

export function AddContactDialog({ onAddContact }: AddContactDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(contactLinkSchema),
  });

  const onSubmit = (data: any) => {
    onAddContact({
      id: uuidv4(),
      type: selectedPlatform!,
      url: data.url,
    });
    setOpen(false);
    reset();
    setSelectedPlatform(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus className="mr-2 h-4 w-4" />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Contact Link</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {socialPlatforms.map((platform) => {
              const Icon = platform.icon;
              return (
                <Button
                  key={platform.id}
                  type="button"
                  variant={selectedPlatform === platform.id ? "default" : "outline"}
                  className="h-20 flex flex-col items-center justify-center gap-2"
                  onClick={() => setSelectedPlatform(platform.id)}
                >
                  <Icon className="h-6 w-6" />
                  <span className="text-xs">{platform.label}</span>
                </Button>
              );
            })}
          </div>
          {selectedPlatform && (
            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="Enter URL"
                {...register("url")}
              />
              {errors.url && (
                <p className="text-sm text-destructive">{errors.url.message as string}</p>
              )}
            </div>
          )}
          <Button type="submit" disabled={!selectedPlatform}>
            Add Contact Link
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}