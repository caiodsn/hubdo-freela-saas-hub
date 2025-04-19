
export interface Client {
  id: string;
  user_id: string;
  type: 'individual' | 'business';
  created_at: string;
  updated_at: string;
  status: string;
  
  // Common fields
  email: string;
  phone?: string;
  address?: string;
  password?: string;
  
  // Individual fields
  first_name?: string;
  last_name?: string;
  cpf?: string;
  
  // Business fields
  company_name?: string;
  trading_name?: string;
  cnpj?: string;
  partner_name?: string;
  partner_cpf?: string;
  decision_maker_name?: string;
  website?: string;
  
  // Social media fields
  instagram?: string;
  facebook?: string;
  tiktok?: string;
}
