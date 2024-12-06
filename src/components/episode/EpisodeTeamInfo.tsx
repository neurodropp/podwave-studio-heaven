import { useState } from "react";
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EpisodeFormValues } from "@/pages/NewEpisode";
import { Plus, X } from "lucide-react";

interface EpisodeTeamInfoProps {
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

const ROLE_OPTIONS = [
  { value: 'host', label: 'Host' },
  { value: 'editor', label: 'Editor' },
  { value: 'producer', label: 'Producer' },
  { value: 'guest', label: 'Guest' },
  { value: 'soundDesigner', label: 'Sound Designer' },
  { value: 'soundEngineer', label: 'Sound Engineer' },
  { value: 'scriptwriter', label: 'Scriptwriter' },
];

export function EpisodeTeamInfo({ form, inheritedValues }: EpisodeTeamInfoProps) {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [inputValue, setInputValue] = useState('');

  const handleAddRole = () => {
    if (selectedRole && inputValue) {
      form.setValue(selectedRole as keyof EpisodeFormValues, inputValue);
      setSelectedRole('');
      setInputValue('');
    }
  };

  const handleRemoveRole = (role: string) => {
    form.setValue(role as keyof EpisodeFormValues, '');
  };

  const renderExistingRole = (role: string, value: string | undefined) => {
    if (!value) return null;
    
    return (
      <div key={role} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
        <span className="text-sm font-medium">{ROLE_OPTIONS.find(opt => opt.value === role)?.label}:</span>
        <span className="text-sm">{value}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto h-8 w-8 p-0"
          onClick={() => handleRemoveRole(role)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  };

  const renderInheritedValue = (role: string, value: string | undefined) => {
    if (!value) return null;
    
    return (
      <div key={role} className="flex items-center gap-2 p-2 bg-blue-50 rounded-md">
        <span className="text-sm font-medium">{ROLE_OPTIONS.find(opt => opt.value === role)?.label}:</span>
        <span className="text-sm">{value}</span>
        <span className="text-xs text-blue-600 ml-auto">(Inherited from podcast)</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <FormItem className="flex-1">
          <Select
            value={selectedRole}
            onValueChange={setSelectedRole}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {ROLE_OPTIONS.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormItem>

        <FormItem className="flex-1">
          <Input
            placeholder="Enter name"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </FormItem>

        <Button
          type="button"
          onClick={handleAddRole}
          disabled={!selectedRole || !inputValue}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add
        </Button>
      </div>

      <div className="space-y-2">
        {ROLE_OPTIONS.map((role) => {
          const formValue = form.watch(role.value as keyof EpisodeFormValues);
          const inheritedValue = inheritedValues?.[role.value as keyof typeof inheritedValues];
          
          return (
            <div key={role.value}>
              {renderExistingRole(role.value, formValue as string)}
              {!formValue && renderInheritedValue(role.value, inheritedValue)}
            </div>
          );
        })}
      </div>
    </div>
  );
}