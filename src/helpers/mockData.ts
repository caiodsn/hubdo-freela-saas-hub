// Mock data for the application
// In a real app, this would be replaced with API calls

import { 
  Client,
  Contract, 
  DashboardStats, 
  FinancialRecord, 
  Project, 
  Proposal, 
  ProposalItem,
  Service,
  SubscriptionPlan
} from "@/types";

// Generate a unique ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// Mock Clients
export const mockClients: Client[] = [
  {
    id: "1",
    email: "contato@empresaabc.com",
    phone: "(11) 99999-9999",
    type: "business",
    company_name: "Empresa ABC Ltda",
    trading_name: "Empresa ABC",
    address: "Av. Paulista, 1000, São Paulo - SP",
    created_at: "2023-01-10T10:00:00Z",
    updated_at: "2023-01-10T10:00:00Z",
    user_id: "1",
    status: "active"
  },
  {
    id: "2",
    email: "contato@globex.com",
    phone: "(11) 88888-8888",
    type: "business",
    company_name: "Globex Industries S/A",
    trading_name: "Globex Industries",
    address: "Rua Augusta, 500, São Paulo - SP",
    created_at: "2023-02-15T10:00:00Z",
    updated_at: "2023-02-15T10:00:00Z",
    user_id: "1",
    status: "active"
  },
  {
    id: "3",
    email: "joao.silva@email.com",
    phone: "(11) 77777-7777",
    type: "individual",
    first_name: "João",
    last_name: "Silva",
    created_at: "2023-03-20T10:00:00Z",
    updated_at: "2023-03-20T10:00:00Z",
    user_id: "1",
    status: "active"
  },
];

// Mock Services
export const mockServices: Service[] = [
  {
    id: "1",
    name: "Design de Logo",
    description: "Criação de logomarca profissional",
    price: 1500,
    user_id: "1",
    userId: "1",
    created_at: "2023-01-05T10:00:00Z",
    updated_at: "2023-01-05T10:00:00Z",
    createdAt: "2023-01-05T10:00:00Z",
    type: "one_time"
  },
  {
    id: "2",
    name: "Website Institucional",
    description: "Desenvolvimento de website responsivo",
    price: 5000,
    user_id: "1",
    userId: "1",
    created_at: "2023-01-10T10:00:00Z",
    updated_at: "2023-01-10T10:00:00Z",
    createdAt: "2023-01-10T10:00:00Z",
    type: "one_time"
  },
  {
    id: "3",
    name: "Gestão de Redes Sociais",
    description: "Criação de conteúdo e gerenciamento (mensal)",
    price: 2000,
    user_id: "1",
    userId: "1",
    created_at: "2023-02-01T10:00:00Z",
    updated_at: "2023-02-01T10:00:00Z",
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
    client_id: "1",
    userId: "1",
    user_id: "1",
    startDate: "2023-05-01T10:00:00Z",
    endDate: "2023-06-30T10:00:00Z",
    deadline: "2023-06-30T10:00:00Z",
    status: "in_progress",
    description: "Campanha para lançamento de produto X",
    createdAt: "2023-04-20T10:00:00Z",
    created_at: "2023-04-20T10:00:00Z",
    updated_at: "2023-04-20T10:00:00Z"
  },
  {
    id: "2",
    title: "Website Institucional",
    clientId: "2",
    client_id: "2",
    userId: "1",
    user_id: "1",
    startDate: "2023-06-01T10:00:00Z",
    endDate: "2023-07-15T10:00:00Z",
    deadline: "2023-07-15T10:00:00Z",
    status: "in_progress",
    description: "Redesign completo do website",
    createdAt: "2023-05-15T10:00:00Z",
    created_at: "2023-05-15T10:00:00Z",
    updated_at: "2023-05-15T10:00:00Z"
  },
  {
    id: "3",
    title: "Identidade Visual",
    clientId: "3",
    client_id: "3",
    userId: "1",
    user_id: "1",
    startDate: "2023-05-20T10:00:00Z",
    endDate: "2023-06-10T10:00:00Z",
    deadline: "2023-06-10T10:00:00Z",
    status: "pending",
    description: "Logo, cartões e papelaria",
    createdAt: "2023-05-10T10:00:00Z",
    created_at: "2023-05-10T10:00:00Z",
    updated_at: "2023-05-10T10:00:00Z"
  },
];

// Mock Contracts
export const mockContracts: Contract[] = [
  {
    id: "1",
    title: "Contrato de Marketing Digital",
    client_id: "1",
    user_id: "1",
    start_date: "2023-05-01T10:00:00Z",
    end_date: "2023-12-31T10:00:00Z",
    total_value: 24000,
    value: 24000,
    description: "Serviços mensais de marketing digital",
    status: "active",
    type: "recurring",
    content: "Conteúdo do contrato",
    created_at: "2023-05-01T10:00:00Z",
    updated_at: "2023-05-01T10:00:00Z",
  },
  {
    id: "2",
    title: "Desenvolvimento de Website",
    client_id: "2",
    user_id: "1",
    start_date: "2023-06-01T10:00:00Z",
    end_date: "2023-07-31T10:00:00Z",
    total_value: 8000,
    value: 8000,
    description: "Desenvolvimento completo de website",
    status: "active",
    type: "one_time",
    content: "Conteúdo do contrato",
    created_at: "2023-06-01T10:00:00Z",
    updated_at: "2023-06-01T10:00:00Z",
  },
  {
    id: "3",
    title: "Website Redesign",
    client_id: "client1",
    user_id: "user1",
    status: "active",
    start_date: "2023-05-01",
    end_date: "2023-07-01",
    value: 5000,
    created_at: "2023-04-25",
    updated_at: "2023-04-25"
  },
];

// Mock Proposals
export const mockProposals: Proposal[] = [
  {
    id: "1",
    title: "Proposta de Campanha Q4",
    client_id: "1",
    user_id: "1",
    total_value: 6000,
    valid_until: "2023-09-30T10:00:00Z",
    status: "sent",
    created_at: "2023-08-15T10:00:00Z",
    updated_at: "2023-08-15T10:00:00Z",
    is_public: true,
    requires_password: false,
    payment_terms: "à vista",
    viewed_by_client: false,
    enable_accept_button: true,
    url_token: "abc123",
    items: [
      {
        id: "item1",
        proposal_id: "1",
        service_id: "3",
        name: "Gestão de Redes Sociais",
        description: "3 meses de serviço",
        quantity: 3,
        price: 2000,
        total: 6000,
        unit_price: 2000,
        total_price: 6000,
        created_at: "2023-08-15T10:00:00Z",
        updated_at: "2023-08-15T10:00:00Z",
      },
    ],
  },
  {
    id: "2",
    title: "Proposta de Identidade Visual",
    client_id: "3",
    user_id: "1",
    total_value: 1500,
    valid_until: "2023-06-30T10:00:00Z",
    status: "accepted",
    created_at: "2023-05-15T10:00:00Z",
    updated_at: "2023-05-15T10:00:00Z",
    is_public: true,
    requires_password: false,
    payment_terms: "à vista",
    viewed_by_client: true,
    enable_accept_button: true,
    url_token: "def456",
    items: [
      {
        id: "item2",
        proposal_id: "2",
        service_id: "1",
        name: "Design de Logo",
        description: "Design de logomarca",
        quantity: 1,
        price: 1500,
        total: 1500,
        unit_price: 1500,
        total_price: 1500,
        created_at: "2023-05-15T10:00:00Z",
        updated_at: "2023-05-15T10:00:00Z",
      },
    ],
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
    category: "services",
    user_id: "1",
    client_id: "1",
    project_id: "1",
    is_recurring: false,
    created_at: "2023-05-10T10:00:00Z",
    updated_at: "2023-05-10T10:00:00Z",
    status: "completed"
  },
  {
    id: "2",
    type: "income",
    amount: 3000,
    description: "Adiantamento - Globex Industries",
    date: "2023-05-05T10:00:00Z",
    category: "services",
    user_id: "1",
    client_id: "2",
    project_id: "2",
    is_recurring: false,
    created_at: "2023-05-05T10:00:00Z",
    updated_at: "2023-05-05T10:00:00Z",
    status: "completed"
  },
  {
    id: "3",
    type: "expense",
    amount: 800,
    description: "Softwares de Design",
    date: "2023-05-02T10:00:00Z",
    category: "tools",
    user_id: "1",
    is_recurring: false,
    created_at: "2023-05-02T10:00:00Z",
    updated_at: "2023-05-02T10:00:00Z",
    status: "completed"
  },
  {
    id: "4",
    type: "expense",
    amount: 400,
    description: "Marketing Digital",
    date: "2023-05-08T10:00:00Z",
    category: "marketing",
    user_id: "1",
    is_recurring: false,
    created_at: "2023-05-08T10:00:00Z",
    updated_at: "2023-05-08T10:00:00Z",
    status: "completed"
  },
  {
    id: "5",
    type: "income",
    amount: 220,
    description: "Imposto de Serviço",
    date: "2023-05-15T10:00:00Z",
    category: "taxes",
    user_id: "1",
    is_recurring: false,
    created_at: "2023-05-15T10:00:00Z",
    updated_at: "2023-05-15T10:00:00Z",
    status: "completed"
  },
];

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalClients: 24,
  activeProjects: 7,
  pendingProposals: 3,
  monthlyRevenue: 15750,
};

// Mock Subscription Plans
export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: "1",
    name: "Basic",
    description: "For freelancers just starting out",
    price: 9.99,
    interval: "month",
    is_popular: false,
    features: [
      { id: "1", name: "Up to 5 clients", included: true },
      { id: "2", name: "Up to 10 proposals", included: true },
      { id: "3", name: "Basic contract templates", included: true },
      { id: "4", name: "Email support", included: true },
      { id: "5", name: "Advanced reporting", included: false },
      { id: "6", name: "Custom branding", included: false },
      { id: "7", name: "API access", included: false },
    ],
  },
  {
    id: "2",
    name: "Pro",
    description: "For established freelancers",
    price: 24.99,
    interval: "month",
    is_popular: true,
    features: [
      { id: "1", name: "Unlimited clients", included: true },
      { id: "2", name: "Unlimited proposals", included: true },
      { id: "3", name: "All contract templates", included: true },
      { id: "4", name: "Priority support", included: true },
      { id: "5", name: "Advanced reporting", included: true },
      { id: "6", name: "Custom branding", included: true },
      { id: "7", name: "API access", included: false },
    ],
  },
  {
    id: "3",
    name: "Business",
    description: "For agencies and teams",
    price: 49.99,
    interval: "month",
    is_popular: false,
    features: [
      { id: "1", name: "Unlimited clients", included: true },
      { id: "2", name: "Unlimited proposals", included: true },
      { id: "3", name: "All contract templates", included: true },
      { id: "4", name: "24/7 support", included: true },
      { id: "5", name: "Advanced reporting", included: true },
      { id: "6", name: "Custom branding", included: true },
      { id: "7", name: "API access", included: true },
    ],
  },
];

// Helper functions to create new items
export const createClient = (data: Partial<Client>): Client => {
  const newClient: Client = {
    id: generateId(),
    email: data.email || "",
    phone: data.phone || "",
    type: data.type || "individual",
    first_name: data.first_name || "",
    last_name: data.last_name || "",
    company_name: data.company_name || "",
    trading_name: data.trading_name || "",
    address: data.address || "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: "1",
    status: "active"
  };

  return newClient;
};

export const createService = (data: Partial<Service>): Service => {
  const newService: Service = {
    id: generateId(),
    name: data.name || "",
    description: data.description || "",
    price: data.price || 0,
    user_id: "1",
    userId: "1",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
    client_id: data.clientId || data.client_id || "",
    userId: "1",
    user_id: "1",
    startDate: data.startDate || new Date().toISOString(),
    endDate: data.endDate || undefined,
    deadline: data.endDate || data.deadline || new Date().toISOString(),
    status: data.status || "pending",
    description: data.description || "",
    createdAt: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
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
    category: data.category || "others",
    user_id: "1",
    client_id: data.client_id,
    project_id: data.project_id,
    is_recurring: data.is_recurring || false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    status: "pending"
  };

  return newRecord;
};

export const createContract = (data: Partial<Contract>): Contract => {
  const newContract: Contract = {
    id: generateId(),
    title: data.title || "",
    client_id: data.client_id || "",
    user_id: "1",
    start_date: data.start_date || new Date().toISOString(),
    end_date: data.end_date,
    total_value: data.total_value || 0,
    value: data.value || 0,
    description: data.description || "",
    status: data.status || "draft",
    type: data.type || "custom",
    content: data.content || "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  return newContract;
};

export const createProposal = (data: Partial<Proposal>): Proposal => {
  const id = generateId();
  
  const newProposal: Proposal = {
    id,
    title: data.title || "",
    client_id: data.client_id || "",
    user_id: "1",
    total_value: data.total_value || 0,
    valid_until: data.valid_until || new Date().toISOString(),
    status: data.status || "draft",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_public: data.is_public !== undefined ? data.is_public : true,
    requires_password: data.requires_password !== undefined ? data.requires_password : false,
    payment_terms: data.payment_terms || "à vista",
    installment_period: data.installment_period,
    interest_rate: data.interest_rate,
    fifty_fifty: data.fifty_fifty,
    notes: data.notes,
    viewed_by_client: false,
    enable_accept_button: data.enable_accept_button !== undefined ? data.enable_accept_button : true,
    url_token: id,
    items: [],
  };

  return newProposal;
};
