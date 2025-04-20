
export interface Plan {
  id?: string;
  name: string;
  description?: string;
  type: "trial" | "monthly" | "quarterly" | "biannual" | "annual";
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
  title: string;
  description?: string;
  status: string;
  startDate?: string;
  endDate?: string;
  clientId?: string;
  userId?: string;
  user_id?: string;
  client_id?: string;
  start_date?: string;
  end_date?: string;
  createdAt?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectTask {
  id?: string;
  project_id?: string;
  projectId?: string;
  title?: string;
  name?: string;
  description?: string;
  status?: string;
  assigned_to?: string;
  due_date?: string;
  completed?: boolean;
}

export interface ProjectFile {
  id?: string;
  project_id?: string;
  projectId?: string;
  name: string;
  url: string;
  type?: string;
  uploadedAt?: string;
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
  client?: any;
  url_token?: string;
  is_public?: boolean;
  valid_until?: string;
  payment_terms?: string;
  installment_period?: string;
  interest_rate?: number;
  fifty_fifty?: boolean;
  notes?: string;
  requires_password?: boolean;
  access_password?: string;
  enable_accept_button?: boolean;
  viewed_by_client?: boolean;
  items?: ProposalItem[];
}

export interface ProposalItem {
  id?: string;
  proposal_id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total: number;
  service_id?: string;
}

export interface Service {
  id?: string;
  name: string;
  description?: string;
  type: string;
  price: number;
  user_id: string;
  userId?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  hourly_rate?: number;
  duration?: string;
  deadline?: string;
  recurrence?: string;
}

export interface User {
  id?: string;
  name: string;
  email: string;
  role: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff';
  created_at?: string;
  updated_at?: string;
  auth_id?: string;  // Making sure this is explicitly defined
  avatar?: string;
  isActive?: boolean;
}

export interface Client {
  id?: string;
  first_name?: string;
  last_name?: string;
  email: string;
  type: string;
  status: string;
  user_id: string;
  phone?: string;
  company_name?: string;
  trading_name?: string;
  address?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Contract {
  id?: string;
  title: string;
  client_id?: string;
  service_id?: string;
  user_id: string;
  status: string;
  value?: number;
  description?: string;
  type?: string;
  content?: string;
  start_date?: string;
  end_date?: string;
}

export interface FinancialRecord {
  id?: string;
  user_id: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  description?: string;
  client_id?: string;
  project_id?: string;
  is_recurring?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DashboardStats {
  total_revenue: number;
  total_expenses: number;
  active_projects: number;
  pending_proposals: number;
  totalIncome?: number;
  totalExpenses?: number;
  activeClients?: number;
  monthlyRecords?: any[];
  totalClients?: number;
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
  is_active?: boolean;
}

export interface Course {
  id?: string;
  title: string;
  description?: string;
  cover_image?: string;
  access_type: "free" | "locked";
  checkout_url?: string;
  created_at?: string;
  updated_at?: string;
  user_id: string;
}

export interface CourseModule {
  id?: string;
  course_id: string;
  title: string;
  description?: string;
  position: number;
  created_at?: string;
  updated_at?: string;
}

export interface CourseLesson {
  id?: string;
  module_id: string;
  title: string;
  content?: string;
  content_type: "video" | "pdf" | "text";
  video_url?: string;
  pdf_url?: string;
  position: number;
  release_days?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface CourseEnrollment {
  id?: string;
  course_id: string;
  user_id: string;
  enrolled_at?: string;
}

export interface LessonProgress {
  id?: string;
  lesson_id: string;
  user_id: string;
  completed?: boolean;
  last_position?: number;
  updated_at?: string;
}
