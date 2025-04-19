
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
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  createdAt: string;
  userId: string;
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
  clientId: string;
  userId: string;
  services: ProposalService[];
  total: number;
  validUntil: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  url: string;
}

export interface ProposalService {
  serviceId: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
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
