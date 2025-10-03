export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_permissions: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          permission: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          created_at: string
          id: string
          login_subtitle: string
          login_title: string
          logo_url: string | null
          primary_color: string
          secondary_color: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          login_subtitle?: string
          login_title?: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          login_subtitle?: string
          login_title?: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_users: {
        Row: {
          auth_id: string | null
          created_at: string
          email: string
          id: string
          name: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          auth_id?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          auth_id?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      business_profiles: {
        Row: {
          business_type: string
          city: string | null
          cnpj: string | null
          company_name: string | null
          cpf: string | null
          created_at: string
          facebook: string | null
          first_name: string | null
          id: string
          instagram: string | null
          last_name: string | null
          logo_url: string | null
          neighborhood: string | null
          number: string | null
          primary_color: string | null
          secondary_color: string | null
          state: string | null
          street: string | null
          trading_name: string | null
          twitter: string | null
          updated_at: string
          user_id: string
          website: string | null
          zip_code: string | null
        }
        Insert: {
          business_type: string
          city?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          facebook?: string | null
          first_name?: string | null
          id?: string
          instagram?: string | null
          last_name?: string | null
          logo_url?: string | null
          neighborhood?: string | null
          number?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          state?: string | null
          street?: string | null
          trading_name?: string | null
          twitter?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
          zip_code?: string | null
        }
        Update: {
          business_type?: string
          city?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          facebook?: string | null
          first_name?: string | null
          id?: string
          instagram?: string | null
          last_name?: string | null
          logo_url?: string | null
          neighborhood?: string | null
          number?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          state?: string | null
          street?: string | null
          trading_name?: string | null
          twitter?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
          zip_code?: string | null
        }
        Relationships: []
      }
      business_social_media: {
        Row: {
          business_profile_id: string
          created_at: string
          id: string
          platform: string
          updated_at: string
          url: string
        }
        Insert: {
          business_profile_id: string
          created_at?: string
          id?: string
          platform: string
          updated_at?: string
          url: string
        }
        Update: {
          business_profile_id?: string
          created_at?: string
          id?: string
          platform?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_social_media_business_profile_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          cnpj: string | null
          company_name: string | null
          cpf: string | null
          created_at: string
          decision_maker_name: string | null
          document_type: string | null
          email: string
          facebook: string | null
          first_name: string | null
          id: string
          instagram: string | null
          last_name: string | null
          partner_cpf: string | null
          partner_name: string | null
          password: string | null
          phone: string | null
          status: string
          tiktok: string | null
          trading_name: string | null
          type: Database["public"]["Enums"]["client_type"]
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          address?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          decision_maker_name?: string | null
          document_type?: string | null
          email: string
          facebook?: string | null
          first_name?: string | null
          id?: string
          instagram?: string | null
          last_name?: string | null
          partner_cpf?: string | null
          partner_name?: string | null
          password?: string | null
          phone?: string | null
          status?: string
          tiktok?: string | null
          trading_name?: string | null
          type: Database["public"]["Enums"]["client_type"]
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          decision_maker_name?: string | null
          document_type?: string | null
          email?: string
          facebook?: string | null
          first_name?: string | null
          id?: string
          instagram?: string | null
          last_name?: string | null
          partner_cpf?: string | null
          partner_name?: string | null
          password?: string | null
          phone?: string | null
          status?: string
          tiktok?: string | null
          trading_name?: string | null
          type?: Database["public"]["Enums"]["client_type"]
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      contract_templates: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          is_system: boolean
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          is_system?: boolean
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          is_system?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contracts: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          end_date: string | null
          id: string
          installments: number | null
          payment_method: string | null
          payment_terms: string | null
          service_id: string | null
          start_date: string
          status: string
          template_id: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
          value: number | null
        }
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string
          end_date?: string | null
          id?: string
          installments?: number | null
          payment_method?: string | null
          payment_terms?: string | null
          service_id?: string | null
          start_date?: string
          status?: string
          template_id?: string | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
          value?: number | null
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          end_date?: string | null
          id?: string
          installments?: number | null
          payment_method?: string | null
          payment_terms?: string | null
          service_id?: string | null
          start_date?: string
          status?: string
          template_id?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contracts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      course_enrollments: {
        Row: {
          course_id: string
          enrolled_at: string
          id: string
          user_id: string
        }
        Insert: {
          course_id: string
          enrolled_at?: string
          id?: string
          user_id: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lessons: {
        Row: {
          caption: string | null
          content: string | null
          content_type: string
          created_at: string
          custom_buttons: Json | null
          description: string | null
          id: string
          module_id: string
          pdf_url: string | null
          position: number
          release_days: number | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          caption?: string | null
          content?: string | null
          content_type: string
          created_at?: string
          custom_buttons?: Json | null
          description?: string | null
          id?: string
          module_id: string
          pdf_url?: string | null
          position: number
          release_days?: number | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          caption?: string | null
          content?: string | null
          content_type?: string
          created_at?: string
          custom_buttons?: Json | null
          description?: string | null
          id?: string
          module_id?: string
          pdf_url?: string | null
          position?: number
          release_days?: number | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          id: string
          position: number
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          position: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          access_type: Database["public"]["Enums"]["course_access_type"]
          checkout_url: string | null
          cover_image: string | null
          created_at: string
          description: string | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          access_type?: Database["public"]["Enums"]["course_access_type"]
          checkout_url?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_type?: Database["public"]["Enums"]["course_access_type"]
          checkout_url?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_records: {
        Row: {
          amount: number
          category: Database["public"]["Enums"]["financial_category"]
          created_at: string
          date: string
          description: string | null
          id: string
          is_recurring: boolean
          recurrence_type: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          category: Database["public"]["Enums"]["financial_category"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          is_recurring?: boolean
          recurrence_type?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: Database["public"]["Enums"]["financial_category"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          is_recurring?: boolean
          recurrence_type?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_position: number | null
          lesson_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_position?: number | null
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_position?: number | null
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          checkout_url: string | null
          created_at: string | null
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          name: string
          price: number | null
          trial_days: number | null
          type: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          checkout_url?: string | null
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          name: string
          price?: number | null
          trial_days?: number | null
          type: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          checkout_url?: string | null
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          name?: string
          price?: number | null
          trial_days?: number | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      proposal_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          price: number
          proposal_id: string
          quantity: number
          service_id: string | null
          total: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          price: number
          proposal_id: string
          quantity?: number
          service_id?: string | null
          total: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          price?: number
          proposal_id?: string
          quantity?: number
          service_id?: string | null
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          access_password: string | null
          client_id: string | null
          created_at: string
          custom_attributes: Json | null
          enable_accept_button: boolean
          fifty_fifty: boolean | null
          id: string
          installment_period: string | null
          interest_rate: number | null
          is_public: boolean
          notes: string | null
          payment_terms: string
          requires_password: boolean
          status: string
          title: string
          total_value: number
          updated_at: string
          url_token: string
          user_id: string
          valid_until: string
          viewed_at: string | null
          viewed_by_client: boolean
        }
        Insert: {
          access_password?: string | null
          client_id?: string | null
          created_at?: string
          custom_attributes?: Json | null
          enable_accept_button?: boolean
          fifty_fifty?: boolean | null
          id?: string
          installment_period?: string | null
          interest_rate?: number | null
          is_public?: boolean
          notes?: string | null
          payment_terms?: string
          requires_password?: boolean
          status?: string
          title: string
          total_value?: number
          updated_at?: string
          url_token?: string
          user_id: string
          valid_until: string
          viewed_at?: string | null
          viewed_by_client?: boolean
        }
        Update: {
          access_password?: string | null
          client_id?: string | null
          created_at?: string
          custom_attributes?: Json | null
          enable_accept_button?: boolean
          fifty_fifty?: boolean | null
          id?: string
          installment_period?: string | null
          interest_rate?: number | null
          is_public?: boolean
          notes?: string | null
          payment_terms?: string
          requires_password?: boolean
          status?: string
          title?: string
          total_value?: number
          updated_at?: string
          url_token?: string
          user_id?: string
          valid_until?: string
          viewed_at?: string | null
          viewed_by_client?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          deadline: string | null
          description: string | null
          duration: string | null
          hourly_rate: number | null
          id: string
          name: string
          price: number
          recurrence: Database["public"]["Enums"]["recurrence_period"] | null
          type: Database["public"]["Enums"]["service_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          duration?: string | null
          hourly_rate?: number | null
          id?: string
          name: string
          price: number
          recurrence?: Database["public"]["Enums"]["recurrence_period"] | null
          type: Database["public"]["Enums"]["service_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          duration?: string | null
          hourly_rate?: number | null
          id?: string
          name?: string
          price?: number
          recurrence?: Database["public"]["Enums"]["recurrence_period"] | null
          type?: Database["public"]["Enums"]["service_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tax_configurations: {
        Row: {
          applies_to: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          type: string
          updated_at: string
          user_id: string
          value: number
        }
        Insert: {
          applies_to: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          type: string
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          applies_to?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          type?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          permission: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          permission?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_app_user_id_from_auth_id: {
        Args: { user_auth_id: string }
        Returns: string
      }
      get_app_user_role: {
        Args: { user_auth_id: string }
        Returns: string
      }
      get_current_user: {
        Args: Record<PropertyKey, never>
        Returns: {
          auth_id: string | null
          created_at: string
          email: string
          id: string
          name: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }[]
      }
      get_user_profile_by_auth_id: {
        Args: { user_auth_id: string }
        Returns: {
          auth_id: string | null
          created_at: string
          email: string
          id: string
          name: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }[]
      }
      get_user_role: {
        Args: { user_id: string }
        Returns: string
      }
      get_user_role_safe: {
        Args: { user_id: string }
        Returns: string
      }
      is_admin: {
        Args: { user_auth_id: string }
        Returns: boolean
      }
      is_admin_user_by_auth_id: {
        Args: { user_auth_id: string }
        Returns: boolean
      }
      is_same_user_or_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      update_app_settings: {
        Args: {
          p_login_subtitle: string
          p_login_title: string
          p_logo_url: string
          p_primary_color: string
          p_secondary_color: string
        }
        Returns: {
          created_at: string
          id: string
          login_subtitle: string
          login_title: string
          logo_url: string | null
          primary_color: string
          secondary_color: string
          updated_at: string
        }[]
      }
    }
    Enums: {
      client_type: "individual" | "business"
      course_access_type: "free" | "paid" | "locked"
      financial_category:
        | "salary"
        | "freelance"
        | "investments"
        | "other_income"
        | "rent"
        | "utilities"
        | "food"
        | "transportation"
        | "entertainment"
        | "health"
        | "education"
        | "taxes"
        | "subscriptions"
        | "other_expense"
      recurrence_period: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
      service_type: "hourly" | "one_time" | "recurring"
      user_role: "subscriber" | "admin" | "limited_access" | "admin_staff"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      client_type: ["individual", "business"],
      course_access_type: ["free", "paid", "locked"],
      financial_category: [
        "salary",
        "freelance",
        "investments",
        "other_income",
        "rent",
        "utilities",
        "food",
        "transportation",
        "entertainment",
        "health",
        "education",
        "taxes",
        "subscriptions",
        "other_expense",
      ],
      recurrence_period: ["daily", "weekly", "monthly", "quarterly", "yearly"],
      service_type: ["hourly", "one_time", "recurring"],
      user_role: ["subscriber", "admin", "limited_access", "admin_staff"],
    },
  },
} as const
