import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";
import { PODCAST_CATEGORIES } from "../constants/categories";

interface CategorySelectProps {
  form: UseFormReturn<PodcastFormValues>;
  name: "category" | "category_2" | "category_3";
  label: string;
  isOptional?: boolean;
}

export const CategorySelect = ({ form, name, label, isOptional = false }: CategorySelectProps) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isOptional && " (Optional)"}</FormLabel>
          <Select 
            onValueChange={(value) => {
              // Convert "none" back to empty string for the form value
              field.onChange(value === "none" ? "" : value);
            }}
            value={field.value || "none"}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <ScrollArea className="h-80">
                {isOptional && (
                  <SelectItem value="none">None</SelectItem>
                )}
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