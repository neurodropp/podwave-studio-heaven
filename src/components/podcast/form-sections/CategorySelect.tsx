import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";

// Define podcast categories directly if import isn't working
const PODCAST_CATEGORIES: Record<string, string[]> = {
  "Arts": ["Books", "Design", "Fashion & Beauty", "Food", "Performing Arts", "Visual Arts"],
  "Business": ["Careers", "Entrepreneurship", "Investing", "Management", "Marketing", "Non-Profit"],
  "Comedy": ["Comedy Interviews", "Improv", "Stand-Up"],
  "Education": ["Courses", "How To", "Language Learning", "Self-Improvement"],
  "Fiction": ["Comedy Fiction", "Drama", "Science Fiction"],
  "Government": ["Military", "Politics", "Public Policy"],
  "History": ["Ancient History", "Medieval History", "Modern History"],
  "Health & Fitness": ["Alternative Health", "Fitness", "Medicine", "Mental Health", "Nutrition"],
  "Kids & Family": ["Education for Kids", "Parenting", "Pets & Animals", "Stories for Kids"],
  "Leisure": ["Animation & Manga", "Automotive", "Aviation", "Crafts", "Games", "Hobbies"],
  "Music": ["Music Commentary", "Music History", "Music Interviews"],
  "News": ["Business News", "Daily News", "Entertainment News", "News Commentary", "Tech News"],
  "Religion & Spirituality": ["Buddhism", "Christianity", "Hinduism", "Islam", "Judaism", "Spirituality"],
  "Science": ["Astronomy", "Biology", "Chemistry", "Mathematics", "Natural Sciences", "Physics"],
  "Society & Culture": ["Documentary", "Personal Journals", "Philosophy", "Places & Travel", "Relationships"],
  "Sports": ["Baseball", "Basketball", "Cricket", "Fantasy Sports", "Football", "Golf", "Hockey", "Rugby", "Soccer", "Swimming"],
  "Technology": ["Artificial Intelligence", "Cryptocurrency", "Information Technology", "Software Development", "Tech News"],
  "True Crime": ["Crime Documentary", "Crime Stories", "True Crime News"],
  "TV & Film": ["After Shows", "Film History", "Film Interviews", "Film Reviews", "TV Reviews"]
};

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