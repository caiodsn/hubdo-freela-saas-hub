
// Add any missing type definitions here
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  auth_id: string;
  created_at: string;
  updated_at: string;
  avatar: string;
  isActive: boolean;
}

export interface AppSettings {
  id: string;
  business_name: string;
  business_logo: string;
  primary_color: string;
  accent_color: string;
  login_background: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalClients: number;
  activeProjects: number;
  pendingProposals: number;
  monthlyRevenue: number;
}

export interface PlanFeature {
  id: string;
  name: string;
  included: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: "month" | "year";
  features: PlanFeature[];
  is_popular: boolean;
}

export interface Contract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  status: string;
  start_date: string;
  end_date: string;
  value: number;
  totalValue?: number;
  description?: string;
  created_at: string;
  updated_at: string;
}
