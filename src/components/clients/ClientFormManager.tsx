import React, { useState } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { generatePassword } from '@/utils/passwordUtils';
import { ArrowLeft } from 'lucide-react';
import { PersonalInfoStep } from './form-steps/PersonalInfoStep';
import { ContactInfoStep } from './form-steps/ContactInfoStep';
import { SocialInfoStep } from './form-steps/SocialInfoStep';
import { AdditionalInfoStep } from './form-steps/AdditionalInfoStep';

// Define the schema for individual clients
const individualSchema = z.object({
  first_name: z.string().min(1, { message: "Nome é obrigatório" }),
  last_name: z.string().optional(),
  cpf: z.string().min(11, { message: "CPF inválido" }),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  address: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  tiktok: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

// Define the schema for business clients
const businessSchema = z.object({
  company_name: z.string().optional(),
  trading_name: z.string().min(1, { message: "Nome Fantasia é obrigatório" }),
  cnpj: z.string().min(14, { message: "CNPJ inválido" }),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  address: z.string().optional(),
  partner_name: z.string().optional(),
  partner_cpf: z.string().optional(),
  decision_maker_name: z.string().optional(),
  website: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  tiktok: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

// Types for the step system
type IndividualStep = 'personal' | 'contact' | 'social';
type BusinessStep = 'company' | 'contact' | 'additional' | 'social';

// Define the step titles and descriptions
const INDIVIDUAL_STEPS = {
  personal: {
    title: 'Dados Pessoais',
    description: 'Preencha os dados básicos do cliente',
    fields: ['first_name', 'last_name', 'cpf']
  },
  contact: {
    title: 'Contato',
    description: 'Informações de contato e endereço',
    fields: ['email', 'phone', 'address']
  },
  social: {
    title: 'Redes Sociais e Acesso',
    description: 'Configure as redes sociais e dados de login',
    fields: ['instagram', 'facebook', 'tiktok', 'password']
  }
};

const BUSINESS_STEPS = {
  company: {
    title: 'Dados Empresariais',
    description: 'Preencha os dados básicos da empresa',
    fields: ['company_name', 'trading_name', 'cnpj']
  },
  contact: {
    title: 'Contato',
    description: 'Informações de contato e endereço',
    fields: ['email', 'phone', 'address']
  },
  additional: {
    title: 'Informações Adicionais',
    description: 'Dados de sócios e responsáveis',
    fields: ['partner_name', 'partner_cpf', 'decision_maker_name', 'website']
  },
  social: {
    title: 'Redes e Acesso',
    description: 'Configure redes sociais e dados de login',
    fields: ['instagram', 'facebook', 'tiktok', 'password']
  }
};

interface ClientFormManagerProps {
  clientType: 'individual' | 'business';
  onSuccess: () => void;
  onBack: () => void;
}

export const ClientFormManager: React.FC<ClientFormManagerProps> = ({ 
  clientType, 
  onSuccess, 
  onBack 
}) => {
  // Set up the current step state based on client type
  const [currentStep, setCurrentStep] = useState<IndividualStep | BusinessStep>(
    clientType === 'individual' ? 'personal' : 'company'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { toast } = useToast();

  // Select the appropriate form schema based on client type
  const formSchema = clientType === 'individual' ? individualSchema : businessSchema;
  
  // Create the form with the selected schema
  const methods = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: clientType === 'individual' 
      ? {
          first_name: "",
          last_name: "",
          cpf: "",
          email: "",
          phone: "",
          address: "",
          instagram: "",
          facebook: "",
          tiktok: "",
          password: generatePassword(10),
        }
      : {
          company_name: "",
          trading_name: "",
          cnpj: "",
          email: "",
          phone: "",
          address: "",
          partner_name: "",
          partner_cpf: "",
          decision_maker_name: "",
          website: "",
          instagram: "",
          facebook: "",
          tiktok: "",
          password: generatePassword(10),
        },
    mode: "onSubmit"
  });

  // Navigation functions
  const handleBack = () => {
    if (clientType === 'individual') {
      if (currentStep === 'contact') setCurrentStep('personal');
      else if (currentStep === 'social') setCurrentStep('contact');
      else if (currentStep === 'personal') onBack();
    } else {
      if (currentStep === 'contact') setCurrentStep('company');
      else if (currentStep === 'additional') setCurrentStep('contact');
      else if (currentStep === 'social') setCurrentStep('additional');
      else if (currentStep === 'company') onBack();
    }
  };

  const handleNext = async () => {
    let fields: string[] = [];
    
    if (clientType === 'individual') {
      fields = INDIVIDUAL_STEPS[currentStep as IndividualStep].fields;
      
      // Validate only the fields for the current step
      const isValid = await methods.trigger(fields as any);
      if (!isValid) return;
      
      if (currentStep === 'personal') setCurrentStep('contact');
      else if (currentStep === 'contact') setCurrentStep('social');
      
    } else {
      fields = BUSINESS_STEPS[currentStep as BusinessStep].fields;
      
      // Validate only the fields for the current step
      const isValid = await methods.trigger(fields as any);
      if (!isValid) return;
      
      if (currentStep === 'company') setCurrentStep('contact');
      else if (currentStep === 'contact') setCurrentStep('additional');
      else if (currentStep === 'additional') setCurrentStep('social');
    }
  };

  const onSubmit = async (data: any) => {
    // Only proceed if we're on the final step
    const isFinalStep = 
      (clientType === 'individual' && currentStep === 'social') ||
      (clientType === 'business' && currentStep === 'social');
      
    if (!isFinalStep) {
      handleNext();
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Get the current authenticated user's session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        throw new Error('Erro ao obter sessão do usuário');
      }
      
      if (!session?.user?.id) {
        console.error('No user ID found in session');
        throw new Error('Usuário não está autenticado');
      }
      
      const userId = session.user.id;
      
      if (clientType === 'individual') {
        // Create individual client
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'individual',
          document_type: 'cpf',
          first_name: data.first_name,
          last_name: data.last_name,
          cpf: data.cpf.replace(/\D/g, ''), // Store without formatting
          email: data.email,
          phone: data.phone,
          address: data.address,
          instagram: data.instagram,
          facebook: data.facebook,
          tiktok: data.tiktok,
          password: data.password,
        });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
      } else {
        // Create business client
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'business',
          document_type: 'cnpj',
          company_name: data.company_name,
          trading_name: data.trading_name,
          cnpj: data.cnpj.replace(/\D/g, ''), // Store without formatting
          email: data.email,
          phone: data.phone,
          address: data.address,
          partner_name: data.partner_name,
          partner_cpf: data.partner_cpf?.replace(/\D/g, ''), // Store without formatting
          decision_maker_name: data.decision_maker_name,
          website: data.website,
          instagram: data.instagram,
          facebook: data.facebook,
          tiktok: data.tiktok,
          password: data.password,
        });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
      }
      
      toast({
        title: "Cliente adicionado com sucesso",
        description: "O cliente foi cadastrado e já pode ser gerenciado.",
        variant: "default",
      });
      
      onSuccess();
    } catch (error: any) {
      console.error("Error adding client:", error);
      toast({
        title: "Erro ao adicionar cliente",
        description: error.message || "Não foi possível adicionar o cliente. Por favor, tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render the appropriate step content
  const renderStepContent = () => {
    if (clientType === 'individual') {
      switch (currentStep) {
        case 'personal':
          return <PersonalInfoStep />;
        case 'contact':
          return <ContactInfoStep />;
        case 'social':
          return <SocialInfoStep />;
        default:
          return null;
      }
    } else {
      switch (currentStep) {
        case 'company':
          return <PersonalInfoStep isCompany />;
        case 'contact':
          return <ContactInfoStep />;
        case 'additional':
          return <AdditionalInfoStep />;
        case 'social':
          return <SocialInfoStep />;
        default:
          return null;
      }
    }
  };

  const steps = clientType === 'individual' 
    ? Object.entries(INDIVIDUAL_STEPS).map(([key, value]) => ({ 
        id: key, 
        title: value.title 
      }))
    : Object.entries(BUSINESS_STEPS).map(([key, value]) => ({ 
        id: key, 
        title: value.title 
      }));

  const isFinalStep = 
    (clientType === 'individual' && currentStep === 'social') ||
    (clientType === 'business' && currentStep === 'social');

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div 
                className={`rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium
                  ${currentStep === step.id 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-muted-foreground"}`}
              >
                {index + 1}
              </div>
              <div 
                className={`text-sm mx-2 hidden sm:block
                  ${currentStep === step.id 
                    ? "text-foreground font-medium" 
                    : "text-muted-foreground"}`}
              >
                {step.title}
              </div>
              {index < steps.length - 1 && (
                <div className="w-10 h-1 bg-muted mx-1"></div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-muted/20 p-4 rounded-lg border border-muted">
          <h2 className="text-lg font-medium">
            {clientType === 'individual' 
              ? INDIVIDUAL_STEPS[currentStep as IndividualStep].title
              : BUSINESS_STEPS[currentStep as BusinessStep].title
            }
          </h2>
          <p className="text-sm text-muted-foreground">
            {clientType === 'individual' 
              ? INDIVIDUAL_STEPS[currentStep as IndividualStep].description
              : BUSINESS_STEPS[currentStep as BusinessStep].description
            }
          </p>
        </div>

        <div className="space-y-6 py-4">
          {renderStepContent()}
        </div>

        <div className="flex justify-between pt-4 gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            className="flex items-center gap-2 bg-background hover:bg-muted/50"
          >
            <ArrowLeft size={16} /> Voltar
          </Button>

          {isFinalStep ? (
            <Button 
              type="submit" 
              className="ml-auto bg-primary hover:bg-primary/90 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Cadastrando..." : "Concluir Cadastro"}
            </Button>
          ) : (
            <Button 
              type="button" 
              onClick={handleNext} 
              className="ml-auto bg-primary hover:bg-primary/90 text-white"
            >
              Próximo
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
};
