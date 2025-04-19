
// Types for the application

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff';
  avatar?: string;
  planId?: string;
  isActive: boolean;
  createdAt: string;
}

// Client Types 
export interface Client {
  id: string;
  name?: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt: string;
  userId: string;
  
  // Business client fields
  type?: 'individual' | 'business';
  company_name?: string;
  trading_name?: string;
  first_name?: string;
  last_name?: string;
}

// Service Types
export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  userId: string;
  createdAt: string;
  type: 'hourly' | 'one_time' | 'recurring';
  hourly_rate?: number;
  duration?: string;
  deadline?: string;
  recurrence?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

// Financial Types
export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense' | 'tax';
  amount: number;
  description: string;
  date: string;
  category?: string;
  userId: string;
  clientId?: string;
  projectId?: string;
}

// Contract Types
export interface Contract {
  id: string;
  title: string;
  clientId: string;
  userId: string;
  startDate: string;
  endDate?: string;
  value: number;
  description?: string;
  status: 'draft' | 'active' | 'completed' | 'canceled';
  createdAt: string;
}

// Proposal Types
export interface Proposal {
  id: string;
  title: string;
  client_id: string; // Using snake_case to match DB column
  client?: Client;   // Added client object for joins
  user_id: string;
  total_value: number;
  valid_until: string;
  is_public: boolean;
  requires_password: boolean;
  access_password?: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  payment_terms: string;
  installment_period?: string;
  interest_rate?: number;
  fifty_fifty?: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  viewed_by_client: boolean;
  viewed_at?: string;
  enable_accept_button: boolean;
  custom_attributes?: any;
  url_token: string;
  items?: ProposalItem[];
}

export interface ProposalItem {
  id: string;
  proposal_id: string;
  service_id?: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total: number;
  created_at: string;
  updated_at: string;
}

// Project Types
export interface Project {
  id: string;
  title: string;
  clientId: string;
  userId: string;
  startDate: string;
  endDate?: string;
  status: 'pending' | 'in_progress' | 'completed';
  description?: string;
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  projectId?: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
}

// Subscription Plan Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  createdAt: string;
}

// Dashboard Analytics Types
export interface DashboardStats {
  totalClients: number;
  activeProjects: number;
  pendingProposals: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  monthlyProfit: number;
}
