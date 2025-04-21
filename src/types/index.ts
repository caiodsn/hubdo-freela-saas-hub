
export * from './business';
export * from './clients';
export * from './contracts';

export interface User {
  id: string;
  auth_id: string;
  name: string;
  email: string;
  role: 'admin' | 'subscriber' | 'limited_access' | 'admin_staff';
  created_at: string;
  updated_at: string;
  avatar?: string; // Add this missing field to fix avatar-related errors
}

// Adding missing types that were referenced in import statements
export interface Proposal {
  id: string;
  title: string;
  client_id: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  expiration_date?: string;
  total_value: number;
  client?: any;
  items?: ProposalItem[];
}

export interface ProposalItem {
  id: string;
  proposal_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  client_id: string;
  status: 'pending' | 'in_progress' | 'completed';
  deadline: string;
  created_at: string;
  updated_at: string;
  client?: any;
  tasks?: ProjectTask[];
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectFile {
  id: string;
  project_id: string;
  filename: string;
  file_url: string;
  file_type: string;
  size: number;
  uploaded_at: string;
}

export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: string;
  payment_method?: string;
  status: 'pending' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'one_time' | 'recurring' | 'hourly';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  is_popular: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppSettings {
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  login_title: string;
  login_subtitle: string;
}

export interface DashboardStats {
  total_clients: number;
  active_projects: number;
  pending_invoices: number;
  monthly_revenue: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  is_popular: boolean;
}
