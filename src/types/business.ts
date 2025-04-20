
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
  phone?: string;
}

export interface BusinessSocialMedia {
  id: string;
  business_profile_id: string;
  platform: string;
  url: string;
}

export type ServiceType = 'hourly' | 'one_time' | 'recurring';
export type RecurrencePeriod = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly';
export type DurationType = '24h' | '7d' | '15d' | '30d' | string;

export interface Service {
  id: string;
  name: string;
  description?: string;
  type: ServiceType;
  price: number;
  hourly_rate?: number;
  recurrence?: RecurrencePeriod;
  duration?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}
