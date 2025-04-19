
import { useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";

export function useFinancialData(dateRange: { from: Date; to: Date }) {
  const [financialRecords, setFinancialRecords] = useState<Tables<'financial_records'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFinancialRecords() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('financial_records')
          .select('*')
          .gte('date', dateRange.from.toISOString())
          .lte('date', dateRange.to.toISOString());

        if (error) throw error;
        setFinancialRecords(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchFinancialRecords();
  }, [dateRange]);

  return { financialRecords, loading, error };
}
