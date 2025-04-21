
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
  avatar?: string;
  isActive?: boolean;
}

export interface EnrolledUser extends User {
  enrollmentId?: string;
}

// Proposal-related types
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
  valid_until?: string;
  payment_terms?: string;
  installment_period?: string;
  interest_rate?: number;
  fifty_fifty?: boolean;
  enable_accept_button?: boolean;
  notes?: string;
  requires_password?: boolean;
  viewed_by_client?: boolean;
  access_password?: string;
  viewed_at?: string;
  user_id?: string;
  url_token?: string;
  is_public?: boolean;
  custom_attributes?: any;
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
  name?: string;
  price?: number;
  total?: number;
  service_id?: string;
}

// Project-related types
export interface Project {
  id: string;
  title: string;
  description: string;
  client_id: string;
  clientId?: string;
  status: 'pending' | 'in_progress' | 'completed';
  deadline: string;
  created_at: string;
  updated_at: string;
  client?: any;
  tasks?: ProjectTask[];
  startDate?: string;
  endDate?: string;
  userId?: string;
  createdAt?: string;
  user_id?: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  projectId?: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  due_date?: string;
  created_at: string;
  updated_at: string;
  completed?: boolean;
}

export interface ProjectFile {
  id: string;
  project_id: string;
  filename: string;
  file_url: string;
  file_type: string;
  size: number;
  uploaded_at: string;
  projectId?: string;
  name?: string;
  uploadedAt?: string;
  type?: string; 
  url?: string;
}

// Finance-related types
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
  user_id?: string;
  client_id?: string;
  project_id?: string;
  is_recurring?: boolean;
}

// Service-related types
export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'one_time' | 'recurring' | 'hourly';
  user_id: string;
  created_at: string;
  updated_at: string;
  userId?: string;
  deadline?: string;
  duration?: string;
  hourly_rate?: number;
  recurrence?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  createdAt?: string;
}

// Plan-related types
export interface Plan {
  id: string;
  name: string;
  description?: string;
  type: string;
  price?: number;
  trial_days?: number;
  features?: any[];
  is_active?: boolean;
  checkout_url?: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

// Added missing types
export interface PlanFeature {
  id: string;
  name: string;
  included: boolean;
}

export interface AppSettings {
  login_title: string;
  login_subtitle: string;
  primary_color: string;
  secondary_color: string;
  logo_url: string | null;
}

export interface Contract {
  id: string;
  title: string;
  content: string;
  client_id?: string;
  service_id?: string;
  start_date: string;
  end_date?: string;
  value?: number;
  status: 'draft' | 'active' | 'completed' | 'canceled';
  type: 'custom' | 'template';
  template_id?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  payment_terms?: string;
  payment_method?: string;
  installments?: number;
}

export interface DashboardStats {
  totalClients: number;
  totalProjects: number;
  totalRevenue: number;
  pendingInvoices: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
}
