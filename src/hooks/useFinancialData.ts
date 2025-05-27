
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export function useFinancialData(dateRange: { from: Date; to: Date }) {
  const fetchFinancialRecords = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        throw new Error('Usuário não autenticado');
      }

      const { data, error } = await supabase
        .from('financial_records')
        .select('*')
        .eq('user_id', session.user.id)
        .gte('date', dateRange.from.toISOString().split('T')[0])
        .lte('date', dateRange.to.toISOString().split('T')[0])
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching financial records:', error);
      throw new Error(error instanceof Error ? error.message : 'An unknown error occurred');
    }
  };

  const { data: financialRecords, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['financialRecords', dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: fetchFinancialRecords,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 5, // 5 minutes
  });

  const error = queryError ? (queryError instanceof Error ? queryError.message : 'Error fetching data') : null;

  return { financialRecords, loading, error };
}
