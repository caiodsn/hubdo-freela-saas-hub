
import React, { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { PersonalDataStep } from './individual/PersonalDataStep';
import { ContactDataStep } from './individual/ContactDataStep';
import { AccessDataStep } from './individual/AccessDataStep';
import { BusinessPersonalDataStep } from './business/BusinessPersonalDataStep';
import { BusinessContactDataStep } from './business/BusinessContactDataStep';
import { BusinessCompanyDataStep } from './business/BusinessCompanyDataStep';
import { useToast } from '@/hooks/use-toast';
import { normalizePhone, normalizeCPF, normalizeCNPJ } from '@/utils/maskUtils';
import { supabase } from "@/integrations/supabase/client";

export interface ClientFormValues {
  type: 'individual' | 'business';
  first_name: string;
  last_name?: string;
  email: string;
  password?: string;
  phone?: string;
  cpf?: string;
  partner_cpf?: string;
  website?: string;
  company_name?: string;
  trading_name?: string;
  cnpj?: string;
  decision_maker_name?: string;
  address?: string;
  socialMedia?: Record<string, string>;
}

const clientSchema = z.object({
  type: z.enum(['individual', 'business']),
  first_name: z.string().min(1, 'Nome é obrigatório'),
  last_name: z.string().optional(),
  email: z.string().email('Email inválido').min(1, 'Email é obrigatório'),
  password: z.string().optional(),
  phone: z.string().optional(),
  cpf: z.string().optional(),
  partner_cpf: z.string().optional(),
  website: z.string().optional(),
  company_name: z.string().optional(),
  trading_name: z.string().optional(),
  cnpj: z.string().optional(),
  decision_maker_name: z.string().optional(),
  address: z.string().optional(),
  socialMedia: z.record(z.string()).optional(),
});

interface ClientRegistrationFormProps {
  clientType: 'individual' | 'business';
  onClose: () => void;
  onSuccess: () => void;
}

export function ClientRegistrationForm({ clientType, onClose, onSuccess }: ClientRegistrationFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      type: clientType,
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      phone: '',
      cpf: '',
      partner_cpf: '',
      website: '',
      company_name: '',
      trading_name: '',
      cnpj: '',
      decision_maker_name: '',
      address: '',
      socialMedia: {},
    }
  });
  
  const nextStep = async () => {
    // Validate current step fields
    let fieldsToValidate: (keyof ClientFormValues)[] = [];
    
    if (clientType === 'individual') {
      if (currentStep === 1) {
        fieldsToValidate = ['first_name', 'last_name', 'cpf'];
      } else if (currentStep === 2) {
        fieldsToValidate = ['email', 'phone', 'website'];
      }
    } else {
      if (currentStep === 1) {
        fieldsToValidate = ['first_name', 'last_name', 'partner_cpf'];
      } else if (currentStep === 2) {
        fieldsToValidate = ['email', 'phone', 'website'];
      } else if (currentStep === 3) {
        fieldsToValidate = ['company_name', 'trading_name', 'cnpj', 'decision_maker_name', 'address'];
      }
    }
    
    const result = await form.trigger(fieldsToValidate as any);
    if (!result) return;
    
    const maxSteps = clientType === 'individual' ? 3 : 4;
    if (currentStep < maxSteps) {
      setCurrentStep(currentStep + 1);
    }
  };
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const onSubmit = async (data: ClientFormValues) => {
    try {
      setIsSubmitting(true);
      
      // Process form data to match the clients table
      const clientData = {
        type: data.type,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        phone: data.phone ? normalizePhone(data.phone) : undefined,
        cpf: data.type === 'individual' ? (data.cpf ? normalizeCPF(data.cpf) : undefined) : undefined,
        partner_name: data.type === 'business' ? data.first_name + ' ' + (data.last_name || '') : undefined,
        partner_cpf: data.type === 'business' ? (data.partner_cpf ? normalizeCPF(data.partner_cpf) : undefined) : undefined,
        website: data.website,
        company_name: data.company_name,
        trading_name: data.trading_name,
        cnpj: data.cnpj ? normalizeCNPJ(data.cnpj) : undefined,
        decision_maker_name: data.decision_maker_name,
        address: data.address,
        instagram: data.socialMedia?.['rede_Instagram'] || undefined,
        facebook: data.socialMedia?.['rede_Facebook'] || undefined,
        tiktok: data.socialMedia?.['rede_TikTok'] || undefined,
      };
      
      // Get the current authenticated user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error("Usuário não autenticado");
      }
      
      // Insert client data into the database
      const { error } = await supabase
        .from('clients')
        .insert([{ ...clientData, user_id: session.user.id }]);
      
      if (error) throw error;
      
      toast({
        title: "Cliente cadastrado com sucesso",
        description: "O cliente foi adicionado à sua lista.",
      });
      
      onSuccess();
    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      toast({
        variant: "destructive",
        title: "Erro ao cadastrar cliente",
        description: "Ocorreu um erro ao cadastrar o cliente. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const maxSteps = clientType === 'individual' ? 3 : 4;
  
  // Determine which step component to show
  const renderStepContent = () => {
    if (clientType === 'individual') {
      switch (currentStep) {
        case 1:
          return <PersonalDataStep form={form} />;
        case 2:
          return <ContactDataStep form={form} />;
        case 3:
          return <AccessDataStep form={form} />;
        default:
          return null;
      }
    } else {
      switch (currentStep) {
        case 1:
          return <BusinessPersonalDataStep form={form} />;
        case 2:
          return <BusinessContactDataStep form={form} />;
        case 3:
          return <BusinessCompanyDataStep form={form} />;
        case 4:
          return <AccessDataStep form={form} />;
        default:
          return null;
      }
    }
  };
  
  // Get step title
  const getStepTitle = () => {
    if (clientType === 'individual') {
      switch (currentStep) {
        case 1:
          return "Dados Pessoais";
        case 2:
          return "Dados de Contato";
        case 3:
          return "Dados de Acesso";
        default:
          return "";
      }
    } else {
      switch (currentStep) {
        case 1:
          return "Dados Pessoais";
        case 2:
          return "Dados de Contato";
        case 3:
          return "Dados da Empresa";
        case 4:
          return "Dados de Acesso";
        default:
          return "";
      }
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-6">
          {/* Progress bar */}
          <div className="w-full bg-muted rounded-full h-2.5">
            <div 
              className="bg-primary h-2.5 rounded-full" 
              style={{ width: `${(currentStep / maxSteps) * 100}%` }}
            ></div>
          </div>
          
          <h3 className="text-lg font-medium">
            {getStepTitle()} 
            <span className="text-sm text-muted-foreground ml-2">
              Passo {currentStep} de {maxSteps}
            </span>
          </h3>
          
          {/* Step content */}
          {renderStepContent()}
        </div>
        
        {/* Navigation buttons */}
        <div className="flex justify-between pt-4 border-t">
          <Button 
            type="button" 
            variant="outline" 
            onClick={currentStep === 1 ? onClose : prevStep}
          >
            {currentStep === 1 ? "Cancelar" : "Voltar"}
          </Button>
          
          <div className="space-x-2">
            {currentStep === maxSteps ? (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Criando..." : "Criar Cliente"}
              </Button>
            ) : (
              <Button type="button" onClick={nextStep}>
                Próximo
              </Button>
            )}
          </div>
        </div>
      </form>
    </Form>
  );
}
