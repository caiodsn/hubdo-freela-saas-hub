
import React, { useState, useCallback } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { generatePassword } from '@/utils/passwordUtils';
import { ArrowLeft } from 'lucide-react';
import { ProgressSteps } from './ProgressSteps';
import { PersonalInfoStep } from './PersonalInfoStep';
import { ContactInfoStep } from './ContactInfoStep';
import { SocialInfoStep } from './SocialInfoStep';
import { AdditionalInfoStep } from './AdditionalInfoStep';
import { AccessInfoStep } from './AccessInfoStep';

export type FormStep = 'personal' | 'contact' | 'social' | 'access' | 'company' | 'additional';

interface ClientFormStepsProps {
  clientType: 'individual' | 'business';
  onSuccess: () => void;
  onBack: () => void;
  onSubmissionStart?: () => void;
}

const individualSchema = z.object({
  first_name: z.string().min(1, { message: "Nome é obrigatório" }),
  last_name: z.string().optional(),
  cpf: z.string().min(11, { message: "CPF inválido" }),
  email: z.string().email({ message: "Email inválido" }).min(1, { message: "Email é obrigatório" }),
  phone: z.string().min(1, { message: "Telefone é obrigatório" }),
  address: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  tiktok: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

const businessSchema = z.object({
  company_name: z.string().optional(),
  trading_name: z.string().min(1, { message: "Nome Fantasia é obrigatório" }),
  cnpj: z.string().min(14, { message: "CNPJ inválido" }),
  email: z.string().email({ message: "Email inválido" }).min(1, { message: "Email é obrigatório" }),
  phone: z.string().min(1, { message: "Telefone é obrigatório" }),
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

export const ClientFormSteps: React.FC<ClientFormStepsProps> = ({
  clientType,
  onSuccess,
  onBack,
  onSubmissionStart,
}) => {
  const [currentStep, setCurrentStep] = useState<FormStep>(
    clientType === 'individual' ? 'personal' : 'company'
  );
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const steps = clientType === 'individual'
    ? [
        { id: 'personal', title: 'Dados Pessoais' },
        { id: 'contact', title: 'Contato' },
        { id: 'social', title: 'Redes Sociais' },
        { id: 'access', title: 'Dados de Acesso' },
      ]
    : [
        { id: 'company', title: 'Dados da Empresa' },
        { id: 'contact', title: 'Contato' },
        { id: 'additional', title: 'Informações Adicionais' },
        { id: 'social', title: 'Redes Sociais' },
        { id: 'access', title: 'Dados de Acesso' },
      ];

  const formSchema = clientType === 'individual' ? individualSchema : businessSchema;
  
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
        }
  });

  const handleBack = useCallback(() => {
    if (clientType === 'individual') {
      if (currentStep === 'contact') setCurrentStep('personal');
      else if (currentStep === 'social') setCurrentStep('contact');
      else if (currentStep === 'access') setCurrentStep('social');
      else if (currentStep === 'personal') onBack();
    } else {
      if (currentStep === 'contact') setCurrentStep('company');
      else if (currentStep === 'additional') setCurrentStep('contact');
      else if (currentStep === 'social') setCurrentStep('additional');
      else if (currentStep === 'access') setCurrentStep('social');
      else if (currentStep === 'company') onBack();
    }
  }, [clientType, currentStep, onBack]);

  const handleNext = useCallback(async () => {
    // Define fields to validate based on current step and client type
    let fieldsToValidate: string[] = [];
    
    if (clientType === 'individual') {
      if (currentStep === 'personal') {
        fieldsToValidate = ['first_name', 'cpf']; // Required fields for personal step
      } else if (currentStep === 'contact') {
        fieldsToValidate = ['email', 'phone']; // Required fields for contact step
      } else if (currentStep === 'social') {
        // Social fields are optional, so we can proceed without validation
        fieldsToValidate = [];
      }
    } else {
      if (currentStep === 'company') {
        fieldsToValidate = ['trading_name', 'cnpj']; // Required fields for company step
      } else if (currentStep === 'contact') {
        fieldsToValidate = ['email', 'phone']; // Required fields for contact step
      } else if (currentStep === 'additional') {
        // Additional fields are optional
        fieldsToValidate = [];
      } else if (currentStep === 'social') {
        // Social fields are optional
        fieldsToValidate = [];
      }
    }
    
    // Validate the required fields for the current step
    if (fieldsToValidate.length > 0) {
      const isValid = await methods.trigger(fieldsToValidate as any);
      
      if (!isValid) {
        // If validation fails, show all errors and prevent moving to next step
        methods.trigger(); // Trigger validation for all fields to show errors
        return;
      }
    }
    
    // If validation passes, advance to the next step
    if (clientType === 'individual') {
      if (currentStep === 'personal') setCurrentStep('contact');
      else if (currentStep === 'contact') setCurrentStep('social');
      else if (currentStep === 'social') setCurrentStep('access');
    } else {
      if (currentStep === 'company') setCurrentStep('contact');
      else if (currentStep === 'contact') setCurrentStep('additional');
      else if (currentStep === 'additional') setCurrentStep('social');
      else if (currentStep === 'social') setCurrentStep('access');
    }
  }, [clientType, currentStep, methods]);

  const onSubmit = async (data: any) => {
    const isFinalStep = 
      (clientType === 'individual' && currentStep === 'access') ||
      (clientType === 'business' && currentStep === 'access');
      
    if (!isFinalStep) {
      handleNext();
      return;
    }

    // Validate password in the final step
    const isPasswordValid = await methods.trigger('password');
    if (!isPasswordValid) {
      return; // Stop submission if password validation fails
    }
    
    try {
      setIsSubmitting(true);
      // Notify parent that submission is starting
      if (onSubmissionStart) {
        onSubmissionStart();
      }
      
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        throw new Error('Erro ao obter sessão do usuário');
      }
      
      const userId = session.user.id;
      
      if (clientType === 'individual') {
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'individual',
          document_type: 'cpf',
          first_name: data.first_name,
          last_name: data.last_name,
          cpf: data.cpf.replace(/\D/g, ''),
          email: data.email,
          phone: data.phone,
          address: data.address,
          instagram: data.instagram,
          facebook: data.facebook,
          tiktok: data.tiktok,
          password: data.password,
        });
        
        if (error) throw error;
      } else {
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'business',
          document_type: 'cnpj',
          company_name: data.company_name,
          trading_name: data.trading_name,
          cnpj: data.cnpj.replace(/\D/g, ''),
          email: data.email,
          phone: data.phone,
          address: data.address,
          partner_name: data.partner_name,
          partner_cpf: data.partner_cpf?.replace(/\D/g, ''),
          decision_maker_name: data.decision_maker_name,
          website: data.website,
          instagram: data.instagram,
          facebook: data.facebook,
          tiktok: data.tiktok,
          password: data.password,
        });
        
        if (error) throw error;
      }
      
      toast({
        title: "Cliente adicionado com sucesso",
        description: "O cliente foi cadastrado e já pode ser gerenciado.",
      });
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao adicionar cliente",
        description: error.message || "Não foi possível adicionar o cliente. Por favor, tente novamente.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const handleSetStep = useCallback((step: FormStep) => {
    // Verificar se é um passo válido para o tipo de cliente atual
    const isValidStep = steps.some(s => s.id === step);
    if (!isValidStep) return;
    
    // Se o passo for válido, verificar a ordem para evitar pular etapas
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    const targetIndex = steps.findIndex(s => s.id === step);
    
    // Só permite ir para passos anteriores ou o próximo passo
    if (targetIndex <= currentIndex) {
      setCurrentStep(step);
    }
  }, [currentStep, steps]);

  const renderStepContent = () => {
    if (clientType === 'individual') {
      switch (currentStep) {
        case 'personal':
          return <PersonalInfoStep />;
        case 'contact':
          return <ContactInfoStep />;
        case 'social':
          return <SocialInfoStep />;
        case 'access':
          return <AccessInfoStep />;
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
        case 'access':
          return <AccessInfoStep />;
        default:
          return null;
      }
    }
  };

  const isFinalStep = 
    (clientType === 'individual' && currentStep === 'access') ||
    (clientType === 'business' && currentStep === 'access');

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
        <ProgressSteps 
          steps={steps} 
          currentStep={currentStep} 
          setCurrentStep={handleSetStep}
          clientType={clientType}
        />

        <div className="bg-muted/10 p-6 rounded-xl border">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight">
              {clientType === 'individual' 
                ? currentStep === 'personal' ? 'Dados Pessoais'
                  : currentStep === 'contact' ? 'Informações de Contato'
                  : currentStep === 'social' ? 'Redes Sociais'
                  : 'Dados de Acesso'
                : currentStep === 'company' ? 'Dados da Empresa'
                  : currentStep === 'contact' ? 'Informações de Contato'
                  : currentStep === 'additional' ? 'Informações Adicionais'
                  : currentStep === 'social' ? 'Redes Sociais'
                  : 'Dados de Acesso'
              }
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {clientType === 'individual' 
                ? currentStep === 'personal' ? 'Preencha os dados básicos do cliente'
                  : currentStep === 'contact' ? 'Adicione as informações de contato'
                  : currentStep === 'social' ? 'Configure as redes sociais'
                  : 'Configure os dados de acesso'
                : currentStep === 'company' ? 'Preencha os dados da empresa'
                  : currentStep === 'contact' ? 'Adicione as informações de contato'
                  : currentStep === 'additional' ? 'Informações complementares'
                  : currentStep === 'social' ? 'Configure as redes sociais'
                  : 'Configure os dados de acesso'
              }
            </p>
          </div>

          <div className="space-y-6">
            {renderStepContent()}
          </div>
        </div>

        <div className="flex justify-between gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            className="bg-background hover:bg-muted/50"
            disabled={isSubmitting}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>

          {isFinalStep ? (
            <Button 
              type="submit"
              className="bg-primary hover:bg-primary/90 text-white min-w-[120px]"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Cadastrando..." : "Concluir"}
            </Button>
          ) : (
            <Button 
              type="button"
              onClick={handleNext}
              className="bg-primary hover:bg-primary/90 text-white min-w-[120px]"
            >
              Avançar
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
};
