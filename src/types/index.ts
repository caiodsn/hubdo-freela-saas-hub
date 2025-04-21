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
  // Added to fix errors
  logo_url: string | null;
  secondary_color: string;
  login_title: string;
  login_subtitle: string;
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
  type?: string;
}

// Adding Plan type for the components that use it
export type Plan = SubscriptionPlan;

export interface Contract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  status: string;
  start_date: string;
  end_date: string | undefined;
  value: number;
  totalValue?: number;
  description?: string;
  created_at: string;
  updated_at: string;
  // Adding missing fields
  type?: "template" | "custom";
  content?: string;
}

// Adding Project and related types
export interface Project {
  id: string;
  title: string;
  clientId: string;
  client_id: string;
  userId: string;
  user_id: string;
  startDate: string;
  endDate?: string;
  deadline: string;
  status: string;
  description: string;
  createdAt: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  projectId?: string;
  title: string;
  description: string;
  status: string;
  completed: boolean;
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
  type: string;
  url: string;
  name?: string;
  uploadedAt?: string;
}

// Adding Client type
export interface Client {
  id: string;
  email: string;
  phone: string;
  type: "business" | "individual";
  company_name?: string;
  trading_name?: string;
  address?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  status: string;
  first_name?: string;
  last_name?: string;
}

// Adding Service type
export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  user_id: string;
  userId: string;
  created_at: string;
  updated_at: string;
  createdAt: string;
  type: "one_time" | "recurring" | "hourly";
  hourly_rate?: number;
  duration?: string;
  deadline?: string;
  recurrence?: string;
}

// Adding Proposal and ProposalItem types
export interface Proposal {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  total_value: number;
  valid_until: string;
  status: string;
  created_at: string;
  updated_at: string;
  is_public: boolean;
  requires_password: boolean;
  payment_terms: string;
  installment_period?: number;
  interest_rate?: number;
  fifty_fifty?: boolean;
  notes?: string;
  viewed_by_client: boolean;
  enable_accept_button: boolean;
  url_token: string;
  items: ProposalItem[];
  client?: {
    id: string;
    first_name?: string;
    last_name?: string;
    company_name?: string;
    trading_name?: string;
    type: "business" | "individual";
  };
  access_password?: string;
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
  unit_price: number;
  total_price: number;
  created_at: string;
  updated_at: string;
}

// Adding FinancialRecord type
export interface FinancialRecord {
  id: string;
  type: "income" | "expense";
  amount: number;
  description: string;
  date: string;
  category: string;
  user_id: string;
  client_id?: string;
  project_id?: string;
  is_recurring: boolean;
  created_at: string;
  updated_at: string;
  status: string;
}
