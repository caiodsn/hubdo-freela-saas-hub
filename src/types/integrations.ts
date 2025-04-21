
import { Database } from "@/integrations/supabase/types";

// This file augments the Supabase database types with our new tables
// until the Supabase types file can be regenerated

// Extend the Public schema to add our new tables
export type CustomTables = {
  courses: {
    Row: {
      id: string;
      title: string;
      description: string | null;
      cover_image: string | null;
      checkout_url: string | null;
      access_type: 'free' | 'paid' | 'locked';
      user_id: string;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      title: string;
      description?: string | null;
      cover_image?: string | null;
      checkout_url?: string | null;
      access_type: 'free' | 'paid' | 'locked';
      user_id: string;
      created_at?: string;
      updated_at?: string;
    };
    Update: {
      id?: string;
      title?: string;
      description?: string | null;
      cover_image?: string | null;
      checkout_url?: string | null;
      access_type?: 'free' | 'paid' | 'locked';
      user_id?: string;
      created_at?: string;
      updated_at?: string;
    };
  };
  course_modules: {
    Row: {
      id: string;
      title: string;
      description: string | null;
      position: number;
      course_id: string;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      title: string;
      description?: string | null;
      position: number;
      course_id: string;
      created_at?: string;
      updated_at?: string;
    };
    Update: {
      id?: string;
      title?: string;
      description?: string | null;
      position?: number;
      course_id?: string;
      created_at?: string;
      updated_at?: string;
    };
  };
  course_lessons: {
    Row: {
      id: string;
      title: string;
      description: string | null;
      content: string | null;
      content_type: 'video' | 'text' | 'pdf';
      video_url: string | null;
      pdf_url: string | null;
      position: number;
      module_id: string;
      release_days: number | null;
      caption: string | null;
      custom_buttons: any[] | null;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      title: string;
      description?: string | null;
      content?: string | null;
      content_type: 'video' | 'text' | 'pdf';
      video_url?: string | null;
      pdf_url?: string | null;
      position: number;
      module_id: string;
      release_days?: number | null;
      caption?: string | null;
      custom_buttons?: any[] | null;
      created_at?: string;
      updated_at?: string;
    };
    Update: {
      id?: string;
      title?: string;
      description?: string | null;
      content?: string | null;
      content_type?: 'video' | 'text' | 'pdf';
      video_url?: string | null;
      pdf_url?: string | null;
      position?: number;
      module_id?: string;
      release_days?: number | null;
      caption?: string | null;
      custom_buttons?: any[] | null;
      created_at?: string;
      updated_at?: string;
    };
  };
  course_enrollments: {
    Row: {
      id: string;
      course_id: string;
      user_id: string;
      enrolled_at: string;
    };
    Insert: {
      id?: string;
      course_id: string;
      user_id: string;
      enrolled_at?: string;
    };
    Update: {
      id?: string;
      course_id?: string;
      user_id?: string;
      enrolled_at?: string;
    };
  };
  lesson_progress: {
    Row: {
      id: string;
      lesson_id: string;
      user_id: string;
      completed: boolean;
      last_position: number | null;
      updated_at: string;
    };
    Insert: {
      id?: string;
      lesson_id: string;
      user_id: string;
      completed?: boolean;
      last_position?: number | null;
      updated_at?: string;
    };
    Update: {
      id?: string;
      lesson_id?: string;
      user_id?: string;
      completed?: boolean;
      last_position?: number | null;
      updated_at?: string;
    };
  };
}

// Helper type that augments the Database public schema
export type ExtendedDatabase = Database & {
  public: Database['public'] & {
    Tables: Database['public']['Tables'] & CustomTables
  }
};

// Export a strongly-typed Supabase client
export type ExtendedSupabaseClient = ReturnType<typeof createClient<ExtendedDatabase>>;

// This allows importing the createClient function
import { createClient } from '@supabase/supabase-js';
