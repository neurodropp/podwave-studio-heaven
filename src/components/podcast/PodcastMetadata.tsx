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
import { ScrollArea } from "@/components/ui/scroll-area";

const PODCAST_CATEGORIES = {
  "Arts": ["Books", "Design", "Fashion & Beauty", "Food", "Performing Arts", "Visual Arts"],
  "Business": ["Careers", "Entrepreneurship", "Investing", "Management", "Marketing", "Nonprofit"],
  "Comedy": ["Comedy Interviews", "Improv", "Stand-Up"],
  "Education": ["Courses", "How To", "Language Learning", "Self-Improvement"],
  "Fiction": ["Comedy Fiction", "Drama", "Science Fiction"],
  "Government": ["Local", "National", "Non-Profit", "Regional"],
  "History": ["Ancient", "Medieval", "Modern"],
  "Health & Fitness": ["Alternative Health", "Fitness", "Medicine", "Mental Health", "Nutrition", "Sexuality"],
  "Kids & Family": ["Education for Kids", "Parenting", "Pets & Animals", "Stories for Kids"],
  "Leisure": ["Animation & Manga", "Automotive", "Aviation", "Crafts", "Games", "Hobbies", "Home & Garden", "Video Games"],
  "Music": ["Music Commentary", "Music History", "Music Interviews"],
  "News": ["Business News", "Daily News", "Entertainment News", "News Commentary", "Politics", "Sports News", "Tech News"],
  "Religion & Spirituality": ["Buddhism", "Christianity", "Hinduism", "Islam", "Judaism", "Religion", "Spirituality"],
  "Science": ["Astronomy", "Chemistry", "Earth Sciences", "Life Sciences", "Mathematics", "Natural Sciences", "Nature", "Physics", "Social Sciences"],
  "Society & Culture": ["Documentary", "Personal Journals", "Philosophy", "Places & Travel", "Relationships"],
  "Sports": ["Baseball", "Basketball", "Cricket", "Fantasy Sports", "Football", "Golf", "Hockey", "Rugby", "Running", "Soccer", "Swimming", "Tennis", "Volleyball", "Wrestling"],
  "Technology": ["Tech News", "Podcasting", "Software How-To"],
  "True Crime": ["Stories", "Analysis", "Documentary"],
  "TV & Film": ["After Shows", "Film History", "Film Interviews", "Film Reviews", "TV Reviews"]
};

export const PodcastMetadata = ({
  form,
}: {
  form: UseFormReturn<PodcastFormValues>;
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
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

        <FormField
          control={form.control}
          name="language"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Language</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a language" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                  <SelectItem value="it">Italian</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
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