
import { useState } from "react";
import { useForm, UseFormProps } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { ZodSchema } from "zod";

interface EntityFormOptions<T> {
  schema: ZodSchema<any>;
  table: string;
  id?: string;
  defaultValues?: T;
  onSuccess?: (data: any) => void;
  redirectUrl?: string | ((id: string) => string);
}

export function useEntityForm<T>({
  schema,
  table,
  id,
  defaultValues,
  onSuccess,
  redirectUrl
}: EntityFormOptions<T>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const formOptions: UseFormProps<T> = {
    resolver: zodResolver(schema),
    defaultValues: defaultValues as any,
  };

  const form = useForm<T>(formOptions);

  const handleSubmit = async (values: T) => {
    setIsSubmitting(true);
    
    try {
      let data;
      
      if (id) {
        // Update existing entity
        const { data: updateData, error } = await supabase
          .from(table)
          .update(values)
          .eq('id', id)
          .select()
          .single();
          
        if (error) throw error;
        data = updateData;
        
        toast({
          title: "Success",
          description: "Updated successfully.",
        });
      } else {
        // Create new entity
        const { data: insertData, error } = await supabase
          .from(table)
          .insert(values)
          .select()
          .single();
          
        if (error) throw error;
        data = insertData;
        
        toast({
          title: "Success",
          description: "Created successfully.",
        });
      }
      
      if (onSuccess) {
        onSuccess(data);
      }
      
      if (redirectUrl) {
        const url = typeof redirectUrl === 'function' 
          ? redirectUrl(data.id) 
          : redirectUrl;
        navigate(url);
      }
      
      return data;
    } catch (error) {
      console.error("Form submission error:", error);
      toast({
        title: "Error",
        description: "There was a problem saving your data. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    handleSubmit: form.handleSubmit(handleSubmit),
    isSubmitting,
    reset: form.reset
  };
}
