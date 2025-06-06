
import { createClient } from '@supabase/supabase-js';
import type { ExtendedDatabase } from '@/types/integrations';

const SUPABASE_URL = "https://wbunhhcgzqlttxihvczq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndidW5oaGNnenFsdHR4aWh2Y3pxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUwNTM3NTYsImV4cCI6MjA2MDYyOTc1Nn0.uLv5EG16DUiRCM6AJiuerTsiG0v9aNueYDz1icpI1lw";

export const extendedSupabase = createClient<ExtendedDatabase>(
  SUPABASE_URL, 
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
    }
  }
);
