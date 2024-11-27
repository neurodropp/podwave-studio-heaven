import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Publisher, publisherSchema } from "@/types/podcast";

export function usePublisherForm(publisher?: Publisher) {
  return useForm<Publisher>({
    resolver: zodResolver(publisherSchema),
    defaultValues: {
      name: "",
      description: "",
      website: "",
      email: "",
      contactLinks: [],
    },
    values: publisher // This will update form values when publisher data is loaded
  });
}