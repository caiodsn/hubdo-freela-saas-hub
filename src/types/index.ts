
export interface Plan {
  id?: string;
  name: string;
  description?: string;
  type: string;
  price?: number;
  features?: any[];
  is_active?: boolean;
  trial_days?: number;
  checkout_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id?: string;
  name: string;
  description?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  client_id?: string;
  user_id?: string;
}

export interface ProjectTask {
  id?: string;
  project_id?: string;
  name: string;
  description?: string;
  status?: string;
  assigned_to?: string;
  due_date?: string;
}

export interface ProjectFile {
  id?: string;
  project_id?: string;
  name: string;
  url: string;
  type?: string;
}

export interface Proposal {
  id?: string;
  title: string;
  total_value: number;
  status: string;
  client_id?: string;
  user_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProposalItem {
  id?: string;
  proposal_id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Service {
  id?: string;
  name: string;
  description?: string;
  type: string;
  price: number;
  user_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface User {
  id?: string;
  name: string;
  email: string;
  role: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff';
  created_at?: string;
  updated_at?: string;
}

export interface Client {
  id?: string;
  first_name?: string;
  last_name?: string;
  email: string;
  type: string;
  status: string;
  user_id: string;
}

export interface Contract {
  id?: string;
  title: string;
  client_id?: string;
  service_id?: string;
  user_id: string;
  status: string;
  value?: number;
}

export interface FinancialRecord {
  id?: string;
  user_id: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  description?: string;
}

export interface DashboardStats {
  total_revenue: number;
  total_expenses: number;
  active_projects: number;
  pending_proposals: number;
}

export interface AppSettings {
  id?: string;
  login_title: string;
  login_subtitle: string;
  logo_url?: string | null;
  primary_color: string;
  secondary_color: string;
  created_at?: string;
  updated_at?: string;
}

export interface SubscriptionPlan {
  id?: string;
  name: string;
  price: number;
  features: string[];
}
