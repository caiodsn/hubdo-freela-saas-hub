// Mock data for the application
// In a real app, this would be replaced with API calls

import { 
  Client,
  Contract, 
  DashboardStats, 
  FinancialRecord, 
  Project, 
  Proposal, 
  Service,
  SubscriptionPlan
} from "@/types";

// Generate a unique ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// Mock Clients
export const mockClients: Client[] = [
  {
    id: "1",
    name: "Empresa ABC",
    email: "contato@empresaabc.com",
    phone: "(11) 99999-9999",
    company: "Empresa ABC Ltda",
    address: "Av. Paulista, 1000, São Paulo - SP",
    createdAt: "2023-01-10T10:00:00Z",
    userId: "1",
  },
  {
    id: "2",
    name: "Globex Industries",
    email: "contato@globex.com",
    phone: "(11) 88888-8888",
    company: "Globex Industries S/A",
    address: "Rua Augusta, 500, São Paulo - SP",
    createdAt: "2023-02-15T10:00:00Z",
    userId: "1",
  },
  {
    id: "3",
    name: "João Silva",
    email: "joao.silva@email.com",
    phone: "(11) 77777-7777",
    createdAt: "2023-03-20T10:00:00Z",
    userId: "1",
  },
];

// Mock Services
export const mockServices: Service[] = [
  {
    id: "1",
    name: "Design de Logo",
    description: "Criação de logomarca profissional",
    price: 1500,
    userId: "1",
    createdAt: "2023-01-05T10:00:00Z",
    type: "one_time"
  },
  {
    id: "2",
    name: "Website Institucional",
    description: "Desenvolvimento de website responsivo",
    price: 5000,
    userId: "1",
    createdAt: "2023-01-10T10:00:00Z",
    type: "one_time"
  },
  {
    id: "3",
    name: "Gestão de Redes Sociais",
    description: "Criação de conteúdo e gerenciamento (mensal)",
    price: 2000,
    userId: "1",
    createdAt: "2023-02-01T10:00:00Z",
    type: "recurring",
    recurrence: "monthly"
  },
];

// Mock Projects
export const mockProjects: Project[] = [
  {
    id: "1",
    title: "Campanha Redes Sociais Q3",
    clientId: "1",
    userId: "1",
    startDate: "2023-05-01T10:00:00Z",
    endDate: "2023-06-30T10:00:00Z",
    status: "in_progress",
    description: "Campanha para lançamento de produto X",
    createdAt: "2023-04-20T10:00:00Z",
  },
  {
    id: "2",
    title: "Website Institucional",
    clientId: "2",
    userId: "1",
    startDate: "2023-06-01T10:00:00Z",
    endDate: "2023-07-15T10:00:00Z",
    status: "in_progress",
    description: "Redesign completo do website",
    createdAt: "2023-05-15T10:00:00Z",
  },
  {
    id: "3",
    title: "Identidade Visual",
    clientId: "3",
    userId: "1",
    startDate: "2023-05-20T10:00:00Z",
    endDate: "2023-06-10T10:00:00Z",
    status: "pending",
    description: "Logo, cartões e papelaria",
    createdAt: "2023-05-10T10:00:00Z",
  },
];

// Mock Contracts
export const mockContracts: Contract[] = [
  {
    id: "1",
    title: "Contrato de Marketing Digital",
    clientId: "1",
    userId: "1",
    startDate: "2023-05-01T10:00:00Z",
    endDate: "2023-12-31T10:00:00Z",
    value: 24000,
    description: "Serviços mensais de marketing digital",
    status: "active",
    createdAt: "2023-04-25T10:00:00Z",
  },
  {
    id: "2",
    title: "Desenvolvimento de Website",
    clientId: "2",
    userId: "1",
    startDate: "2023-06-01T10:00:00Z",
    endDate: "2023-07-31T10:00:00Z",
    value: 8000,
    description: "Desenvolvimento completo de website",
    status: "active",
    createdAt: "2023-05-20T10:00:00Z",
  },
];

// Mock Proposals
export const mockProposals: Proposal[] = [
  {
    id: "1",
    title: "Proposta de Campanha Q4",
    clientId: "1",
    userId: "1",
    services: [
      {
        serviceId: "3",
        name: "Gestão de Redes Sociais",
        description: "3 meses de serviço",
        quantity: 3,
        price: 2000,
      },
    ],
    total: 6000,
    validUntil: "2023-09-30T10:00:00Z",
    status: "sent",
    createdAt: "2023-08-15T10:00:00Z",
    url: "/proposals/1",
  },
  {
    id: "2",
    title: "Proposta de Identidade Visual",
    clientId: "3",
    userId: "1",
    services: [
      {
        serviceId: "1",
        name: "Design de Logo",
        quantity: 1,
        price: 1500,
      },
    ],
    total: 1500,
    validUntil: "2023-06-30T10:00:00Z",
    status: "accepted",
    createdAt: "2023-05-15T10:00:00Z",
    url: "/proposals/2",
  },
];

// Mock Financial Records
export const mockFinancialRecords: FinancialRecord[] = [
  {
    id: "1",
    type: "income",
    amount: 2000,
    description: "Pagamento mensal - Empresa ABC",
    date: "2023-05-10T10:00:00Z",
    category: "Serviços",
    userId: "1",
    clientId: "1",
    projectId: "1",
  },
  {
    id: "2",
    type: "income",
    amount: 3000,
    description: "Adiantamento - Globex Industries",
    date: "2023-05-05T10:00:00Z",
    category: "Serviços",
    userId: "1",
    clientId: "2",
    projectId: "2",
  },
  {
    id: "3",
    type: "expense",
    amount: 800,
    description: "Softwares de Design",
    date: "2023-05-02T10:00:00Z",
    category: "Ferramentas",
    userId: "1",
  },
  {
    id: "4",
    type: "expense",
    amount: 400,
    description: "Marketing Digital",
    date: "2023-05-08T10:00:00Z",
    category: "Marketing",
    userId: "1",
  },
  {
    id: "5",
    type: "tax",
    amount: 220,
    description: "Imposto de Serviço",
    date: "2023-05-15T10:00:00Z",
    category: "Impostos",
    userId: "1",
  },
];

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalClients: 3,
  activeProjects: 2,
  pendingProposals: 1,
  monthlyRevenue: 5280,
  monthlyExpenses: 1420,
  monthlyProfit: 3860,
};

// Mock Subscription Plans
export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: "1",
    name: "Plano Básico",
    price: 49.90,
    billingCycle: "monthly",
    features: [
      "Até 10 clientes",
      "Até 10 projetos",
      "Criação de propostas",
      "Gerenciamento financeiro básico",
    ],
    createdAt: "2023-01-01T10:00:00Z",
  },
  {
    id: "2",
    name: "Plano Profissional",
    price: 99.90,
    billingCycle: "monthly",
    features: [
      "Clientes ilimitados",
      "Projetos ilimitados",
      "Propostas comerciais avançadas",
      "Gerenciamento financeiro completo",
      "Contratos personalizados",
      "Relatórios avançados",
    ],
    createdAt: "2023-01-01T10:00:00Z",
  },
];

// Helper functions to create new items
export const createClient = (data: Partial<Client>): Client => {
  const newClient: Client = {
    id: generateId(),
    name: data.name || "",
    email: data.email || "",
    phone: data.phone || "",
    company: data.company || "",
    address: data.address || "",
    createdAt: new Date().toISOString(),
    userId: "1",
  };

  return newClient;
};

export const createService = (data: Partial<Service>): Service => {
  const newService: Service = {
    id: generateId(),
    name: data.name || "",
    description: data.description || "",
    price: data.price || 0,
    userId: "1",
    createdAt: new Date().toISOString(),
    type: data.type || "one_time",
    hourly_rate: data.hourly_rate,
    duration: data.duration,
    deadline: data.deadline,
    recurrence: data.recurrence
  };

  return newService;
};

export const createProject = (data: Partial<Project>): Project => {
  const newProject: Project = {
    id: generateId(),
    title: data.title || "",
    clientId: data.clientId || "",
    userId: "1",
    startDate: data.startDate || new Date().toISOString(),
    endDate: data.endDate,
    status: data.status || "pending",
    description: data.description || "",
    createdAt: new Date().toISOString(),
  };

  return newProject;
};

export const createFinancialRecord = (data: Partial<FinancialRecord>): FinancialRecord => {
  const newRecord: FinancialRecord = {
    id: generateId(),
    type: data.type || "income",
    amount: data.amount || 0,
    description: data.description || "",
    date: data.date || new Date().toISOString(),
    category: data.category,
    userId: "1",
    clientId: data.clientId,
    projectId: data.projectId,
  };

  return newRecord;
};

export const createContract = (data: Partial<Contract>): Contract => {
  const newContract: Contract = {
    id: generateId(),
    title: data.title || "",
    clientId: data.clientId || "",
    userId: "1",
    startDate: data.startDate || new Date().toISOString(),
    endDate: data.endDate,
    value: data.value || 0,
    description: data.description || "",
    status: data.status || "draft",
    createdAt: new Date().toISOString(),
  };

  return newContract;
};

export const createProposal = (data: Partial<Proposal>): Proposal => {
  const id = generateId();
  
  const newProposal: Proposal = {
    id,
    title: data.title || "",
    clientId: data.clientId || "",
    userId: "1",
    services: data.services || [],
    total: data.total || 0,
    validUntil: data.validUntil || new Date().toISOString(),
    status: data.status || "draft",
    createdAt: new Date().toISOString(),
    url: `/proposals/${id}`,
  };

  return newProposal;
};
