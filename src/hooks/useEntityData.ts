
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UUID_REGEX } from "@/lib/utils";

interface EntityConfig {
  table: string;
  idParam?: string;
  slugParam?: string;
  additionalSelect?: string;
  additionalCondition?: (query: any) => any;
  transformResponse?: (data: any) => any;
  redirectToSlug?: boolean;
}

export function useEntityData<T>({
  table,
  idParam,
  slugParam,
  additionalSelect = "",
  additionalCondition,
  transformResponse,
  redirectToSlug = true
}: EntityConfig) {
  // Determine if we're using legacy route (ID) or slug route
  const isLegacyRoute = !!idParam && !slugParam;
  const identifier = slugParam || idParam;
  const isValidId = idParam ? UUID_REGEX.test(idParam) : false;

  return useQuery({
    queryKey: [table, identifier],
    queryFn: async () => {
      if (isLegacyRoute && !isValidId) {
        throw new Error(`Invalid ${table} ID format`);
      }

      if (!identifier) {
        throw new Error(`No ${table} identifier provided`);
      }

      let query = supabase.from(table).select(`*${additionalSelect ? `, ${additionalSelect}` : ""}`);
      
      // Apply the appropriate condition based on whether we're using ID or slug
      if (isLegacyRoute) {
        query = query.eq('id', idParam);
      } else {
        query = query.eq('slug', slugParam);
      }

      // Apply any additional conditions if provided
      if (additionalCondition) {
        query = additionalCondition(query);
      }

      const { data, error } = await query.single();
      
      if (error) {
        console.error(`Error fetching ${table}:`, error);
        throw error;
      }
      
      if (!data) {
        throw new Error(`${table} not found`);
      }

      // Transform the response if a transformer function is provided
      const transformedData = transformResponse ? transformResponse(data) : data;
      
      return transformedData as T;
    },
    enabled: !!identifier && (isLegacyRoute ? isValidId : true),
  });
}
