export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      banners: {
        Row: {
          ativo: boolean | null
          id: number
          link: string | null
          ordem: number | null
          subtitulo: string | null
          titulo: string
          url_imagem: string
        }
        Insert: {
          ativo?: boolean | null
          id?: number
          link?: string | null
          ordem?: number | null
          subtitulo?: string | null
          titulo: string
          url_imagem: string
        }
        Update: {
          ativo?: boolean | null
          id?: number
          link?: string | null
          ordem?: number | null
          subtitulo?: string | null
          titulo?: string
          url_imagem?: string
        }
        Relationships: []
      }
      categorias: {
        Row: {
          descricao: string
          id: number
          nome: string
        }
        Insert: {
          descricao: string
          id?: number
          nome: string
        }
        Update: {
          descricao?: string
          id?: number
          nome?: string
        }
        Relationships: []
      }
      configuracoes: {
        Row: {
          chave: string
          valor: string
        }
        Insert: {
          chave: string
          valor: string
        }
        Update: {
          chave?: string
          valor?: string
        }
        Relationships: []
      }
      filtros: {
        Row: {
          arquivo_dng: string | null
          categoria_id: number | null
          id: number
          imagem_previa: string
          is_free: boolean
          is_parent: boolean | null
          nome: string
          planos_disponiveis: string[] | null
          premium: boolean | null
        }
        Insert: {
          arquivo_dng?: string | null
          categoria_id?: number | null
          id?: number
          imagem_previa: string
          is_free?: boolean
          is_parent?: boolean | null
          nome: string
          planos_disponiveis?: string[] | null
          premium?: boolean | null
        }
        Update: {
          arquivo_dng?: string | null
          categoria_id?: number | null
          id?: number
          imagem_previa?: string
          is_free?: boolean
          is_parent?: boolean | null
          nome?: string
          planos_disponiveis?: string[] | null
          premium?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "filtros_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "filtros_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "category_usage"
            referencedColumns: ["categoria_id"]
          },
        ]
      }
      health_check: {
        Row: {
          id: number
          timestamp: string | null
        }
        Insert: {
          id?: number
          timestamp?: string | null
        }
        Update: {
          id?: number
          timestamp?: string | null
        }
        Relationships: []
      }
      permissoes: {
        Row: {
          funcao: string
          id: number
          paginas: string[]
          pode_criar: boolean | null
          pode_editar: boolean | null
          pode_excluir: boolean | null
        }
        Insert: {
          funcao: string
          id?: number
          paginas: string[]
          pode_criar?: boolean | null
          pode_editar?: boolean | null
          pode_excluir?: boolean | null
        }
        Update: {
          funcao?: string
          id?: number
          paginas?: string[]
          pode_criar?: boolean | null
          pode_editar?: boolean | null
          pode_excluir?: boolean | null
        }
        Relationships: []
      }
      personalizacao: {
        Row: {
          config: Json
          id: number
        }
        Insert: {
          config?: Json
          id?: number
        }
        Update: {
          config?: Json
          id?: number
        }
        Relationships: []
      }
      planos: {
        Row: {
          allowed_filters: number[] | null
          formatos_exportacao: string[] | null
          id: number
          nome: string
          periodo_renovacao: string | null
          permite_filtros: boolean | null
          permite_galeria: boolean | null
          preco: number
          qualidade_exportacao: string | null
          recursos: string[]
        }
        Insert: {
          allowed_filters?: number[] | null
          formatos_exportacao?: string[] | null
          id?: number
          nome: string
          periodo_renovacao?: string | null
          permite_filtros?: boolean | null
          permite_galeria?: boolean | null
          preco: number
          qualidade_exportacao?: string | null
          recursos: string[]
        }
        Update: {
          allowed_filters?: number[] | null
          formatos_exportacao?: string[] | null
          id?: number
          nome?: string
          periodo_renovacao?: string | null
          permite_filtros?: boolean | null
          permite_galeria?: boolean | null
          preco?: number
          qualidade_exportacao?: string | null
          recursos?: string[]
        }
        Relationships: []
      }
      product_folders: {
        Row: {
          created_at: string | null
          folder_path: string
          product_id: number
        }
        Insert: {
          created_at?: string | null
          folder_path: string
          product_id: number
        }
        Update: {
          created_at?: string | null
          folder_path?: string
          product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_folders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      produto_itens: {
        Row: {
          arquivo_dng: string | null
          data_criacao: string | null
          id: number
          imagem_capa: string | null
          produto_id: number
          titulo: string
        }
        Insert: {
          arquivo_dng?: string | null
          data_criacao?: string | null
          id?: number
          imagem_capa?: string | null
          produto_id: number
          titulo: string
        }
        Update: {
          arquivo_dng?: string | null
          data_criacao?: string | null
          id?: number
          imagem_capa?: string | null
          produto_id?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "produto_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos: {
        Row: {
          atributos: Json | null
          banner_image: string | null
          beneficios: string[] | null
          categoria_id: number | null
          data_criacao: string | null
          descricao: string
          destaque: boolean | null
          id: number
          link_checkout: string | null
          preco: number
          presets: number[] | null
          title_color: string | null
          titulo: string
          url_capa: string | null
          url_imagem: string
          video_url: string | null
        }
        Insert: {
          atributos?: Json | null
          banner_image?: string | null
          beneficios?: string[] | null
          categoria_id?: number | null
          data_criacao?: string | null
          descricao: string
          destaque?: boolean | null
          id?: number
          link_checkout?: string | null
          preco: number
          presets?: number[] | null
          title_color?: string | null
          titulo: string
          url_capa?: string | null
          url_imagem: string
          video_url?: string | null
        }
        Update: {
          atributos?: Json | null
          banner_image?: string | null
          beneficios?: string[] | null
          categoria_id?: number | null
          data_criacao?: string | null
          descricao?: string
          destaque?: boolean | null
          id?: number
          link_checkout?: string | null
          preco?: number
          presets?: number[] | null
          title_color?: string | null
          titulo?: string
          url_capa?: string | null
          url_imagem?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "produtos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "produtos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "category_usage"
            referencedColumns: ["categoria_id"]
          },
        ]
      }
      subfiltros: {
        Row: {
          adjustments: Json | null
          arquivo_dng: string | null
          filtro_id: number
          filtro_pai_id: number
          id: number
          imagem_previa: string | null
          nome: string
          ordem: number
        }
        Insert: {
          adjustments?: Json | null
          arquivo_dng?: string | null
          filtro_id: number
          filtro_pai_id: number
          id?: number
          imagem_previa?: string | null
          nome: string
          ordem?: number
        }
        Update: {
          adjustments?: Json | null
          arquivo_dng?: string | null
          filtro_id?: number
          filtro_pai_id?: number
          id?: number
          imagem_previa?: string | null
          nome?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "subfiltros_filtro_id_fkey"
            columns: ["filtro_id"]
            isOneToOne: false
            referencedRelation: "filtros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subfiltros_filtro_pai_id_fkey"
            columns: ["filtro_pai_id"]
            isOneToOne: false
            referencedRelation: "filtros"
            referencedColumns: ["id"]
          },
        ]
      }
      translations: {
        Row: {
          created_at: string | null
          id: number
          key: string
          language_code: string
          updated_at: string | null
          value: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          key: string
          language_code: string
          updated_at?: string | null
          value: string
        }
        Update: {
          created_at?: string | null
          id?: number
          key?: string
          language_code?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      user_gallery: {
        Row: {
          created_at: string | null
          file_path: string
          id: string
          metadata: Json | null
          name: string
          public_url: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          file_path: string
          id?: string
          metadata?: Json | null
          name: string
          public_url: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          file_path?: string
          id?: string
          metadata?: Json | null
          name?: string
          public_url?: string
          user_id?: string
        }
        Relationships: []
      }
      usuario_aprovacoes: {
        Row: {
          data_solicitacao: string | null
          email: string
          id: string
          nome: string
          senha: string
          status: string | null
        }
        Insert: {
          data_solicitacao?: string | null
          email: string
          id?: string
          nome: string
          senha: string
          status?: string | null
        }
        Update: {
          data_solicitacao?: string | null
          email?: string
          id?: string
          nome?: string
          senha?: string
          status?: string | null
        }
        Relationships: []
      }
      usuarios: {
        Row: {
          accessible_filters: number[] | null
          aprovado: boolean | null
          ativo: boolean | null
          data_criacao: string | null
          email: string
          funcao: string | null
          id: string
          idioma: string | null
          nome: string | null
          plano: string | null
          purchasedproducts: number[] | null
          senha: string | null
          tema: string | null
          ultimo_login: string | null
        }
        Insert: {
          accessible_filters?: number[] | null
          aprovado?: boolean | null
          ativo?: boolean | null
          data_criacao?: string | null
          email: string
          funcao?: string | null
          id?: string
          idioma?: string | null
          nome?: string | null
          plano?: string | null
          purchasedproducts?: number[] | null
          senha?: string | null
          tema?: string | null
          ultimo_login?: string | null
        }
        Update: {
          accessible_filters?: number[] | null
          aprovado?: boolean | null
          ativo?: boolean | null
          data_criacao?: string | null
          email?: string
          funcao?: string | null
          id?: string
          idioma?: string | null
          nome?: string | null
          plano?: string | null
          purchasedproducts?: number[] | null
          senha?: string | null
          tema?: string | null
          ultimo_login?: string | null
        }
        Relationships: []
      }
      usuarios_produtos: {
        Row: {
          data_compra: string | null
          id: number
          produto_id: number | null
          usuario_id: string | null
        }
        Insert: {
          data_compra?: string | null
          id?: number
          produto_id?: number | null
          usuario_id?: string | null
        }
        Update: {
          data_compra?: string | null
          id?: number
          produto_id?: number | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_produtos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      category_usage: {
        Row: {
          categoria_id: number | null
          categoria_nome: string | null
          filtros_count: number | null
          produtos_count: number | null
        }
        Relationships: []
      }
      user_accessible_filters: {
        Row: {
          filter_id: number | null
          produto_id: number | null
          produto_titulo: string | null
          usuario_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_produtos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      approve_user: {
        Args: { approval_id: string }
        Returns: boolean
      }
      authenticate_user: {
        Args: { _email: string; _senha: string }
        Returns: Json
      }
      check_filter_access: {
        Args: { user_id: string; filter_id: number }
        Returns: boolean
      }
      check_if_user_is_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      check_password: {
        Args: { user_email: string; user_password: string }
        Returns: boolean
      }
      create_personalizacao_table: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_usuario: {
        Args: {
          _nome: string
          _email: string
          _senha: string
          _funcao?: string
          _plano?: string
          _aprovado?: boolean
          _ativo?: boolean
        }
        Returns: string
      }
      get_user_approval_mode: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      http_login: {
        Args: { email: string; password: string }
        Returns: Json
      }
      http_process_webhook: {
        Args: { api_key: string; request_body: Json }
        Returns: Json
      }
      http_register: {
        Args: { nome: string; email: string; senha: string }
        Returns: Json
      }
      is_admin: {
        Args: Record<PropertyKey, never> | { user_id: string }
        Returns: boolean
      }
      is_admin_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      process_webhook_request: {
        Args: { api_key: string; webhook_data: Json }
        Returns: Json
      }
      refresh_user_accessible_filters: {
        Args: { user_id: string }
        Returns: undefined
      }
      reject_user: {
        Args: { approval_id: string }
        Returns: boolean
      }
      user_has_filter_access: {
        Args: { user_id: string; filter_id: number }
        Returns: boolean
      }
      user_has_preset_access: {
        Args: { user_id: string; preset_id: number }
        Returns: boolean
      }
      user_owns_product: {
        Args: { user_id: string; product_id: number }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
