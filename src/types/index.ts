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

// Project types
export interface Project {
  id: string;
  title: string;
  description?: string;
  clientId: string;
  userId: string;
  startDate: string;
  endDate?: string;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  updatedAt?: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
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

// Proposal types
export interface Proposal {
  id: string;
  title: string;
  client_id: string;
  client?: any;
  user_id: string;
  valid_until: string;
  payment_terms: string;
  installment_period?: string;
  interest_rate?: number;
  fifty_fifty?: boolean;
  notes?: string;
  is_public: boolean;
  requires_password: boolean;
  access_password?: string;
  enable_accept_button: boolean;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  total_value: number;
  custom_attributes?: any;
  created_at: string;
  updated_at: string;
  url_token: string;
  viewed_by_client: boolean;
  viewed_at?: string;
  items?: ProposalItem[];
}

export interface ProposalItem {
  id: string;
  proposal_id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total: number;
  service_id?: string;
  created_at?: string;
}

// Service types
export interface Service {
  id: string;
  name: string;
  description?: string;
  type: 'hourly' | 'one_time' | 'recurring';
  price: number;
  hourly_rate?: number;
  recurrence?: string;
  duration?: string;
  deadline?: string;
  userId: string;
  createdAt: string;
}

// User types
export interface User {
  id: string;
  auth_id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
  avatar?: string;
  isActive?: boolean;
}

// Client type
export interface Client {
  id: string;
  type: 'individual' | 'business';
  email: string;
  phone?: string;
  status: 'active' | 'paused';
  first_name?: string;
  last_name?: string;
  company_name?: string;
  trading_name?: string;
  cnpj?: string;
  cpf?: string;
  address?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

// Other types
export interface FinancialRecord {
  id: string;
  user_id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  description?: string;
  is_recurring: boolean;
  recurrence_type?: string;
  created_at: string;
  updated_at: string;
  client_id?: string;
  project_id?: string;
}

export interface Contract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  service_id?: string;
  start_date: string;
  end_date?: string;
  value: number;
  content: string;
  status: string;
  type: string;
  description?: string;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  activeClients: number;
  pendingProposals: number;
  activeProjects: number;
  totalClients?: number;
  monthlyRecords: {
    month: string;
    income: number;
    expenses: number;
  }[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  is_active: boolean;
  billingCycle?: string;
}
