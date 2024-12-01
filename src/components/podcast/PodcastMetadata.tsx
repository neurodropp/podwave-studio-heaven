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
import { LanguageSelect } from "./form-sections/LanguageSelect";
import { categories } from "./constants/categories";

export const PodcastMetadata = ({
  form,
}: {
  form: UseFormReturn<PodcastFormValues>;
}) => {
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Primary Category *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select primary category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Choose the main category for your podcast
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="category_2"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Secondary Category</FormLabel>
            <Select 
              onValueChange={(value) => field.onChange(value === "none" ? null : value)} 
              value={field.value || "none"}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select secondary category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {categories
                  .filter(cat => cat.value !== form.watch('category'))
                  .map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Optional: Choose a second category
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="category_3"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tertiary Category</FormLabel>
            <Select 
              onValueChange={(value) => field.onChange(value === "none" ? null : value)}
              value={field.value || "none"}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select tertiary category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {categories
                  .filter(cat => 
                    cat.value !== form.watch('category') && 
                    cat.value !== form.watch('category_2')
                  )
                  .map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Optional: Choose a third category
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <LanguageSelect form={form} />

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