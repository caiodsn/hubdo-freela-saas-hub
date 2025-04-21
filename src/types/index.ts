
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

// Course-related types
export interface Course {
  id: string;
  title: string;
  description: string;
  cover_image?: string;
  status: 'draft' | 'published' | 'archived';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description?: string;
  order: number;
  course_id: string;
  created_at: string;
  updated_at: string;
  position?: number; // Add position field used in some components
}

export interface CourseLesson {
  id: string;
  title: string;
  content: string;
  video_url?: string;
  duration?: number;
  order: number;
  module_id: string;
  created_at: string;
  updated_at: string;
  content_type?: 'video' | 'pdf' | 'text'; 
  pdf_url?: string;
  release_days?: number;
  position?: number; // Add position field used in some components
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
  description: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: PlanFeature[];
  is_popular: boolean;
  created_at: string;
  updated_at: string;
  type?: string;
  trial_days?: number;
  checkout_url?: string;
  is_active?: boolean;
  enabled?: boolean;
}

export interface PlanFeature {
  name: string;
  enabled: boolean;
}

// App settings
export interface AppSettings {
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  login_title: string;
  login_subtitle: string;
}

// Dashboard stats
export interface DashboardStats {
  total_clients: number;
  active_projects: number;
  pending_invoices: number;
  monthly_revenue: number;
  total_revenue?: number;
  total_expenses?: number;
  totalIncome?: number;
  totalExpenses?: number;
  activeClients?: number;
  totalClients?: number;
  monthlyRecords?: { month: string; income: number; expenses: number }[];
}

// Subscription plan
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  is_popular: boolean;
  is_active?: boolean;
}

// Contract type
export interface Contract {
  id: string;
  title: string;
  client_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  start_date?: string;
  end_date?: string;
  total_value?: number;
  payment_terms?: string;
  description?: string;
  user_id?: string;
  value?: number;
  type?: string;
  content?: string;
}
