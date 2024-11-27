import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";
import { PODCAST_CATEGORIES } from "../constants/categories";

interface CategorySelectProps {
  form: UseFormReturn<PodcastFormValues>;
}

export const CategorySelect = ({ form }: CategorySelectProps) => {
  return (
    <FormField
      control={form.control}
      name="category"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Primary Category</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <ScrollArea className="h-80">
                {Object.entries(PODCAST_CATEGORIES).map(([mainCategory, subCategories]) => (
                  <div key={mainCategory}>
                    <SelectItem value={mainCategory}>{mainCategory}</SelectItem>
                    {subCategories.map((subCategory) => (
                      <SelectItem key={subCategory} value={subCategory} className="pl-6">
                        {subCategory}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </ScrollArea>
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};