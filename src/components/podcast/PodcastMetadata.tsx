import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";
import { CategorySelect } from "./form-sections/CategorySelect";
import { LanguageSelect } from "./form-sections/LanguageSelect";

export const PodcastMetadata = ({
  form,
}: {
  form: UseFormReturn<PodcastFormValues>;
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <CategorySelect form={form} />
        <LanguageSelect form={form} />
      </div>

      <FormField
        control={form.control}
        name="explicit"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Content Rating</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
              value={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select content rating" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="false">Clean</SelectItem>
                <SelectItem value="true">Explicit</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>
              Mark if your podcast contains explicit content
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="contact_email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Contact Email</FormLabel>
            <FormControl>
              <Input type="email" placeholder="podcast@example.com" {...field} />
            </FormControl>
            <FormDescription>
              Email address for listener inquiries
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="website"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Website URL</FormLabel>
            <FormControl>
              <Input type="url" placeholder="https://mypodcast.com" {...field} />
            </FormControl>
            <FormDescription>
              Your podcast's website or landing page
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="copyright"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Copyright</FormLabel>
            <FormControl>
              <Input placeholder="© 2024 My Podcast Name" {...field} />
            </FormControl>
            <FormDescription>
              Copyright information for your podcast
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};