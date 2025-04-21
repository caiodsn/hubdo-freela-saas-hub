
import { supabase } from './client';
import type { ExtendedSupabaseClient } from '@/types/integrations';

// This extends the regular client with our additional table types
export const extendedSupabase = supabase as unknown as ExtendedSupabaseClient;
