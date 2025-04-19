
import React, { useState } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { generatePassword } from '@/utils/passwordUtils';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { PersonalStep } from './registration/PersonalStep';
import { ContactStep } from './registration/ContactStep';
import { CompanyStep } from './registration/CompanyStep';
import { PasswordStep } from './registration/PasswordStep';
import { 
  normalizePhone, 
  normalizeCPF, 
  normalizeCNPJ 
} from '@/utils/maskUtils';
import { Progress } from '@/components/ui/progress';

// Schema for individual client validation
const individualSchema = z.object({
  first_name: z.string().min(1, { message: "Nome é obrigatório" }),
  last_name: z.string().optional(),
  cpf: z.string().min(11, { message: "CPF inválido" }).max(14),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  website: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

// Schema for business client validation
const businessSchema = z.object({
  first_name: z.string().min(1, { message: "Nome é obrigatório" }),
  last_name: z.string().optional(),
  cpf: z.string().min(11, { message: "CPF inválido" }).max(14),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  website: z.string().optional(),
  company_name: z.string().min(1, { message: "Nome jurídico é obrigatório" }),
  trading_name: z.string().min(1, { message: "Nome fantasia é obrigatório" }),
  cnpj: z.string().min(14, { message: "CNPJ inválido" }).max(18),
  decision_maker_name: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  social_networks: z.record(z.string()).optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

interface UserRegistrationFormProps {
  clientType: 'individual' | 'business';
  onSuccess: () => void;
}

export const UserRegistrationForm: React.FC<UserRegistrationFormProps> = ({ 
  clientType,
  onSuccess
}) => {
  // Define the steps based on client type
  const individualSteps = ['personal', 'contact', 'password'];
  const businessSteps = ['personal', 'contact', 'company', 'password'];
  
  const steps = clientType === 'individual' ? individualSteps : businessSteps;
  
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const currentStep = steps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / steps.length) * 100;
  
  const { toast } = useToast();
  
  // Create the form with the selected schema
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
          website: "",
          password: generatePassword(10),
        }
      : {
          first_name: "",
          last_name: "",
          cpf: "",
          email: "",
          phone: "",
          website: "",
          company_name: "",
          trading_name: "",
          cnpj: "",
          decision_maker_name: "",
          address: "",
          city: "",
          state: "",
          zip: "",
          social_networks: {},
          password: generatePassword(10),
        },
    mode: "onBlur"
  });

  // Step validation mapping
  const stepFields = {
    individual: {
      personal: ['first_name', 'last_name', 'cpf'],
      contact: ['email', 'phone', 'website'],
      password: ['password']
    },
    business: {
      personal: ['first_name', 'last_name', 'cpf'],
      contact: ['email', 'phone', 'website'],
      company: ['company_name', 'trading_name', 'cnpj', 'decision_maker_name', 'address', 'city', 'state', 'zip'],
      password: ['password']
    }
  };

  const handleNext = async () => {
    // Get fields to validate for this step
    const fieldsToValidate = clientType === 'individual' 
      ? stepFields.individual[currentStep as keyof typeof stepFields.individual]
      : stepFields.business[currentStep as keyof typeof stepFields.business];
      
    // Validate only the fields for the current step
    const isValid = await methods.trigger(fieldsToValidate as any);
    
    if (isValid) {
      if (currentStepIndex < steps.length - 1) {
        setCurrentStepIndex(currentStepIndex + 1);
      }
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const onSubmit = async (data: any) => {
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
      
      // Format address for business clients
      let formattedAddress = data.address || '';
      if (clientType === 'business' && data.address) {
        formattedAddress = `${data.address}${data.city ? ', ' + data.city : ''}${data.state ? ' - ' + data.state : ''}${data.zip ? ', ' + data.zip : ''}`;
      }
      
      if (clientType === 'individual') {
        // Create individual client
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'individual',
          document_type: 'cpf',
          first_name: data.first_name,
          last_name: data.last_name,
          cpf: normalizeCPF(data.cpf),
          email: data.email,
          phone: normalizePhone(data.phone),
          address: '',
          website: data.website,
          password: data.password,
        });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
      } else {
        // Process social networks
        const instagram = data.social_networks?.instagram || '';
        const facebook = data.social_networks?.facebook || '';
        const tiktok = data.social_networks?.tiktok || '';
          
        // Create business client
        const { error } = await supabase.from('clients').insert({
          user_id: userId,
          type: 'business',
          document_type: 'cnpj',
          first_name: data.first_name,
          last_name: data.last_name,
          cpf: normalizeCPF(data.cpf),
          company_name: data.company_name,
          trading_name: data.trading_name,
          cnpj: normalizeCNPJ(data.cnpj),
          email: data.email,
          phone: normalizePhone(data.phone),
          address: formattedAddress,
          partner_name: '',
          partner_cpf: '',
          decision_maker_name: data.decision_maker_name,
          website: data.website,
          instagram,
          facebook,
          tiktok,
          password: data.password,
        });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
      }
      
      // Success
      onSuccess();
    } catch (error: any) {
      console.error("Error adding client:", error);
      toast({
        title: "Erro ao adicionar cliente",
        description: error.message || "Não foi possível adicionar o cliente. Por favor, tente novamente.",
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 'personal':
        return <PersonalStep />;
      case 'contact':
        return <ContactStep />;
      case 'company':
        return <CompanyStep />;
      case 'password':
        return <PasswordStep />;
      default:
        return null;
    }
  };

  const isLastStep = currentStepIndex === steps.length - 1;

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Etapa {currentStepIndex + 1} de {steps.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>
        
        {/* Step title */}
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">
            {currentStep === 'personal' && 'Dados Pessoais'}
            {currentStep === 'contact' && 'Dados de Contato'}
            {currentStep === 'company' && 'Dados da Empresa'}
            {currentStep === 'password' && 'Dados de Acesso'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {currentStep === 'personal' && 'Informe os dados pessoais do cliente'}
            {currentStep === 'contact' && 'Informe os dados de contato do cliente'}
            {currentStep === 'company' && 'Informe os dados da empresa'}
            {currentStep === 'password' && 'Configure a senha de acesso do cliente'}
          </p>
        </div>
        
        {/* Step content */}
        <div className="space-y-6">
          {renderStepContent()}
        </div>
        
        {/* Navigation buttons */}
        <div className="flex justify-between pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            disabled={currentStepIndex === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
          
          {isLastStep ? (
            <Button 
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Cadastrando..." : "Criar usuário"} <Check className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button 
              type="button" 
              onClick={handleNext}
            >
              Avançar <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
};
