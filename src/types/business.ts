
export interface BusinessProfile {
  id: string;
  user_id: string;
  business_type: 'company' | 'individual';
  trading_name?: string;
  company_name?: string;
  cnpj?: string;
  first_name?: string;
  last_name?: string;
  cpf?: string;
  logo_url?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  website?: string;
  social_media?: BusinessSocialMedia[];
  phone?: string; // Added phone property
}

export interface BusinessSocialMedia {
  id: string;
  business_profile_id: string;
  platform: string;
  url: string;
}
