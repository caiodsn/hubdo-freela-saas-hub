
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ContractTemplate } from '@/types/contracts';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { ClientSelectionStep } from './steps/ClientSelectionStep';
import { ServiceSelectionStep } from './steps/ServiceSelectionStep';
import { PaymentDetailsStep } from './steps/PaymentDetailsStep';
import { ContractDetailsStep } from './steps/ContractDetailsStep';
import { ContractValuesStep } from './steps/ContractValuesStep';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ContractFormManagerProps {
  contractType: 'custom' | 'template';
  template: ContractTemplate | null;
  onBack: () => void;
  onSuccess: () => void;
}

export function ContractFormManager({ contractType, template, onBack, onSuccess }: ContractFormManagerProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: template?.title || '',
    client_id: '',
    service_id: '',
    start_date: new Date().toISOString(),
    end_date: '',
    value: 0,
    payment_method: 'pix',
    payment_terms: 'Pagamento à vista',
    content: template?.content || '',
    type: contractType,
    template_id: template?.id || null,
    status: 'draft'
  });

  const updateFormData = (newData: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...newData }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const handleSubmit = async () => {
    try {
      console.log('Submitting contract with data:', formData);
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !sessionData?.session?.user?.id) {
        throw new Error('Usuário não autenticado');
      }

      // Ensure we only send valid data to the database
      const contractData = {
        user_id: sessionData.session.user.id,
        title: formData.title,
        client_id: formData.client_id || null,
        service_id: formData.service_id || null,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        value: formData.value,
        payment_method: formData.payment_method,
        payment_terms: formData.payment_terms,
        content: formData.content,
        type: formData.type,
        template_id: formData.template_id,
        status: formData.status
      };

      const { data, error } = await supabase
        .from('contracts')
        .insert(contractData)
        .select()
        .single();

      if (error) {
        console.error('Error creating contract:', error);
        throw error;
      }

      console.log('Contract created successfully:', data);
      toast({
        title: "Contrato criado",
        description: "O contrato foi criado com sucesso!",
      });

      onSuccess();
    } catch (error: any) {
      console.error('Erro ao criar contrato:', error);
      toast({
        title: "Erro ao criar contrato",
        description: error?.message || "Ocorreu um erro ao criar o contrato. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <ClientSelectionStep 
          formData={formData}
          updateFormData={updateFormData}
        />;
      case 2:
        return <ServiceSelectionStep 
          formData={formData}
          updateFormData={updateFormData}
        />;
      case 3:
        return <ContractValuesStep 
          formData={formData}
          updateFormData={updateFormData}
        />;
      case 4:
        return <PaymentDetailsStep 
          formData={formData}
          updateFormData={updateFormData}
        />;
      case 5:
        return <ContractDetailsStep 
          formData={formData}
          updateFormData={updateFormData}
          contractType={contractType}
        />;
      default:
        return null;
    }
  };

  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">
          {contractType === 'custom' ? 'Novo Contrato Personalizado' : 'Novo Contrato de Modelo'}
        </h2>
        <Progress value={progress} className="h-2" />
        
        <div className="flex justify-between text-sm text-muted-foreground mt-2">
          <span>Passo {currentStep} de {totalSteps}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="py-4">
        {renderStep()}
      </div>

      <div className="flex justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={prevStep}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          {currentStep === 1 ? 'Voltar' : 'Anterior'}
        </Button>

        {currentStep < totalSteps ? (
          <Button onClick={nextStep}>
            Próximo
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit}>
            Finalizar
            <Check className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
