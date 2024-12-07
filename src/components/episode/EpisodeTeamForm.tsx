import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/types/podcast";

interface EpisodeTeamFormProps {
  form: UseFormReturn<EpisodeFormValues>;
  inheritedValues?: {
    host?: string;
    editor?: string;
    producer?: string;
    soundDesigner?: string;
    soundEngineer?: string;
    scriptwriter?: string;
  };
}

export function EpisodeTeamForm({ form, inheritedValues }: EpisodeTeamFormProps) {
  const teamFields = [
    { name: 'host' as const, label: 'Host', inherited: inheritedValues?.host },
    { name: 'editor' as const, label: 'Editor', inherited: inheritedValues?.editor },
    { name: 'producer' as const, label: 'Producer', inherited: inheritedValues?.producer },
    { name: 'guest' as const, label: 'Guest' },
    { name: 'soundDesigner' as const, label: 'Sound Designer', inherited: inheritedValues?.soundDesigner },
    { name: 'soundEngineer' as const, label: 'Sound Engineer', inherited: inheritedValues?.soundEngineer },
    { name: 'scriptwriter' as const, label: 'Scriptwriter', inherited: inheritedValues?.scriptwriter },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {teamFields.map(({ name, label, inherited }) => (
        <FormField
          key={name}
          control={form.control}
          name={name}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{label}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={inherited ? `Inherited: ${inherited}` : `Enter ${label.toLowerCase()}'s name`}
                  {...field}
                />
              </FormControl>
            </FormItem>
          )}
        />
      ))}
    </div>
  );
}