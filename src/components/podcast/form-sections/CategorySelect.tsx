import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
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
  const [open, setOpen] = useState(false);

  // Flatten categories for search
  const allCategories = Object.entries(PODCAST_CATEGORIES).reduce<Array<{ value: string; label: string }>>((acc, [mainCategory, subCategories]) => {
    acc.push({ value: mainCategory, label: mainCategory });
    subCategories.forEach(subCategory => {
      acc.push({ value: subCategory, label: `${mainCategory} > ${subCategory}` });
    });
    return acc;
  }, []);

  const currentValue = form.watch(name);

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isOptional && " (Optional)"}</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between"
                >
                  {field.value
                    ? allCategories.find((cat) => cat.value === field.value)?.label || field.value
                    : "Select category..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0">
              <Command value={currentValue || ""}>
                <CommandInput placeholder="Search categories..." />
                <CommandEmpty>No category found.</CommandEmpty>
                <CommandGroup>
                  {isOptional && (
                    <CommandItem
                      value=""
                      onSelect={() => {
                        form.setValue(name, "");
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          !field.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      None
                    </CommandItem>
                  )}
                  {allCategories.map((category) => (
                    <CommandItem
                      key={category.value}
                      value={category.value}
                      onSelect={() => {
                        form.setValue(name, category.value);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          field.value === category.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {category.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};