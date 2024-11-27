import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { PodcastFormValues } from "@/types/podcast";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface PublisherSelectProps {
  form: UseFormReturn<PodcastFormValues>;
}

export const PublisherSelect = ({ form }: PublisherSelectProps) => {
  const { data: publishers = [] } = useQuery({
    queryKey: ['publishers'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('publishers')
        .select('id, name')
        .eq('user_id', session.user.id);
      
      if (error) throw error;
      return data || [];
    }
  });

  return (
    <FormField
      control={form.control}
      name="publisherId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Publisher</FormLabel>
          <Select 
            onValueChange={field.onChange} 
            defaultValue={field.value}
            value={field.value}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select a publisher" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {publishers.map((publisher) => (
                <SelectItem key={publisher.id} value={publisher.id}>
                  {publisher.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};