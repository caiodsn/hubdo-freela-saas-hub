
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
  isActive?: boolean; // Add isActive field to fix auth context errors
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
  content_type?: 'video' | 'pdf' | 'text'; // Add missing properties used in EditLessonDialog
  pdf_url?: string;
  release_days?: number;
}

export interface EnrolledUser extends User {
  enrollmentId: string;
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
  is_public?: boolean; // Add is_public property to fix ProposalCard errors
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
  service_id?: string; // Add service_id for mockData
}

// Project-related types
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
  startDate?: string;
  endDate?: string;
  clientId?: string;
  userId?: string;
  createdAt?: string;
  user_id?: string; // Add user_id for mockData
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
  projectId?: string;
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
  type?: string; // Add type property for ProjectDetailPage
  url?: string; // Add url property for consistency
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
  user_id?: string; // Add user_id for mockData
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
  duration?: string; // Add duration property used in EditServiceDialog
  hourly_rate?: number; // Add hourly_rate property
  recurrence?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'; // Add recurrence property
  createdAt?: string; // Add createdAt for mockData
}

// Plan-related types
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
  type?: string;
  trial_days?: number;
  checkout_url?: string;
  is_active?: boolean;
  enabled?: boolean; // Add enabled property for EditPlanDialog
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
}

// Subscription plan
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  is_popular: boolean;
}

// Add Contract type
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
  user_id?: string; // Add user_id for mockData
}
