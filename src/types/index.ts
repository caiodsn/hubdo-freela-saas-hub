
// Add this to the existing types file
export interface Plan {
  id: string;
  name: string;
  description?: string;
  type: 'trial' | 'monthly' | 'quarterly' | 'biannual' | 'annual';
  price: number;
  trial_days?: number;
  checkout_url?: string;
  is_active: boolean;
  features?: { name: string; enabled: boolean }[];
  created_at?: string;
  updated_at?: string;
}
