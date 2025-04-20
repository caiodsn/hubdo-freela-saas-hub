export interface Contract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  service_id?: string;
  start_date: Date | string;
  end_date?: Date | string;
  value: number;
  installments?: number;
  payment_method?: string;
  payment_terms?: string;
  status: 'draft' | 'active' | 'completed' | 'canceled';
  content: string;
  created_at: string;
  updated_at: string;
  type: 'custom' | 'template';
  template_id?: string;
}

export interface ContractTemplate {
  id: string;
  title: string;
  content: string;
  category: string;
  user_id: string;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContractFormData {
  title: string;
  client_id: string;
  service_id?: string;
  start_date: Date | string;
  end_date?: Date | string;
  value: number;
  installments?: number;
  payment_method?: string;
  payment_terms?: string;
  content: string;
  type: 'custom' | 'template';
  template_id?: string;
}

export interface ClientField {
  key: string;
  label: string;
  example: string;
}

export interface ServiceField {
  key: string;
  label: string;
  example: string;
}

export const CLIENT_FIELDS: ClientField[] = [
  { key: "{{client.name}}", label: "Nome do Cliente", example: "João Silva" },
  { key: "{{client.email}}", label: "Email do Cliente", example: "joao@exemplo.com" },
  { key: "{{client.phone}}", label: "Telefone do Cliente", example: "(11) 99999-9999" },
  { key: "{{client.address}}", label: "Endereço do Cliente", example: "Rua Exemplo, 123" },
  { key: "{{client.company}}", label: "Empresa do Cliente", example: "Empresa XYZ" },
  { key: "{{client.document}}", label: "CPF/CNPJ do Cliente", example: "123.456.789-00" }
];

export const SERVICE_FIELDS: ServiceField[] = [
  { key: "{{service.name}}", label: "Nome do Serviço", example: "Desenvolvimento de Website" },
  { key: "{{service.description}}", label: "Descrição do Serviço", example: "Criação de site responsivo com 5 páginas" },
  { key: "{{service.price}}", label: "Preço do Serviço", example: "R$ 5.000,00" },
  { key: "{{service.duration}}", label: "Duração do Serviço", example: "30 dias" }
];

export const BUSINESS_FIELDS: ClientField[] = [
  { key: "{{business.name}}", label: "Nome do Negócio", example: "Minha Empresa" },
  { key: "{{business.email}}", label: "Email do Negócio", example: "contato@minhaempresa.com" },
  { key: "{{business.phone}}", label: "Telefone do Negócio", example: "(11) 88888-8888" },
  { key: "{{business.address}}", label: "Endereço do Negócio", example: "Av. Empresarial, 456" },
  { key: "{{business.document}}", label: "CNPJ do Negócio", example: "12.345.678/0001-90" }
];

export const CONTRACT_FIELDS = [
  ...CLIENT_FIELDS,
  ...SERVICE_FIELDS,
  ...BUSINESS_FIELDS,
  { key: "{{date.today}}", label: "Data Atual", example: "01/01/2023" },
  { key: "{{contract.value}}", label: "Valor do Contrato", example: "R$ 10.000,00" },
  { key: "{{contract.start_date}}", label: "Data de Início", example: "01/01/2023" },
  { key: "{{contract.end_date}}", label: "Data de Término", example: "01/02/2023" }
];

export const CONTRACT_TEMPLATES_CATEGORIES = [
  { value: "traffic", label: "Gestão de Tráfego" },
  { value: "development", label: "Desenvolvimento" },
  { value: "photography", label: "Fotografia" },
  { value: "general", label: "Geral" }
];

export const DEFAULT_CONTRACT_TEMPLATES = {
  traffic: [
    {
      id: 'traffic-1',
      title: 'Contrato de Gestão de Tráfego Pago',
      category: 'traffic',
      content: `**CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE GESTÃO DE TRÁFEGO PAGO**

// ... rest of the traffic management contract content`,
      is_system: true
    },
    {
      id: 'traffic-2',
      title: 'Contrato de Consultoria em Marketing Digital',
      category: 'traffic',
      content: `**CONTRATO DE CONSULTORIA EM MARKETING DIGITAL**

// ... rest of the digital marketing consulting contract content`,
      is_system: true
    },
    {
      id: 'traffic-3',
      title: 'Contrato de Otimização de Campanhas',
      category: 'traffic',
      content: `**CONTRATO DE OTIMIZAÇÃO DE CAMPANHAS PUBLICITÁRIAS**

// ... rest of the campaign optimization contract content`,
      is_system: true
    }
  ],
  development: [
    {
      id: 'dev-1',
      title: 'Contrato de Desenvolvimento Web',
      category: 'development',
      content: `**CONTRATO DE DESENVOLVIMENTO DE WEBSITE**

// ... rest of the web development contract content`,
      is_system: true
    },
    {
      id: 'dev-2',
      title: 'Contrato de Aplicativo Mobile',
      category: 'development',
      content: `**CONTRATO DE DESENVOLVIMENTO DE APLICATIVO MOBILE**

// ... rest of the mobile app development contract content`,
      is_system: true
    },
    {
      id: 'dev-3',
      title: 'Contrato de Manutenção de Software',
      category: 'development',
      content: `**CONTRATO DE MANUTENÇÃO DE SOFTWARE**

// ... rest of the software maintenance contract content`,
      is_system: true
    }
  ],
  photography: [
    {
      id: 'photo-1',
      title: 'Contrato de Ensaio Fotográfico',
      category: 'photography',
      content: `**CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS - ENSAIO**

// ... rest of the photo shoot contract content`,
      is_system: true
    },
    {
      id: 'photo-2',
      title: 'Contrato de Cobertura de Eventos',
      category: 'photography',
      content: `**CONTRATO DE COBERTURA FOTOGRÁFICA DE EVENTOS**

// ... rest of the event photography contract content`,
      is_system: true
    },
    {
      id: 'photo-3',
      title: 'Contrato de Fotografia Comercial',
      category: 'photography',
      content: `**CONTRATO DE FOTOGRAFIA COMERCIAL**

// ... rest of the commercial photography contract content`,
      is_system: true
    }
  ]
};

export const getContractTemplatesByCategory = (
  templates: ContractTemplate[],
  category: string
): ContractTemplate[] => {
  return templates.filter(template => template.category === category);
};
