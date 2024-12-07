import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";

interface PodcastTeamFormProps {
  form: UseFormReturn<PodcastFormValues>;
}

export const PodcastTeamForm = ({ form }: PodcastTeamFormProps) => {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="host"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Host</FormLabel>
            <FormControl>
              <Input placeholder="Enter host name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="editor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Editor</FormLabel>
            <FormControl>
              <Input placeholder="Enter editor name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="producer"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Producer</FormLabel>
            <FormControl>
              <Input placeholder="Enter producer name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="sound_designer"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sound Designer</FormLabel>
            <FormControl>
              <Input placeholder="Enter sound designer name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="sound_engineer"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sound Engineer</FormLabel>
            <FormControl>
              <Input placeholder="Enter sound engineer name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="scriptwriter"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Scriptwriter</FormLabel>
            <FormControl>
              <Input placeholder="Enter scriptwriter name" {...field} value={field.value || ''} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
};