
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Proposal } from "@/types";

import { StepBasicInfo } from "./form-steps/StepBasicInfo";
import { StepPaymentTerms } from "./form-steps/StepPaymentTerms";
import { StepCustomization } from "./form-steps/StepCustomization";
import { StepServices } from "./form-steps/StepServices";

const proposalSchema = z.object({
  title: z.string().min(1, "O título é obrigatório"),
  client_id: z.string().min(1, "Selecione um cliente"),
  valid_until: z.string().min(1, "Informe a data de validade"),
  payment_terms: z.string().min(1, "Selecione a forma de pagamento"),
  installment_period: z.string().optional(),
  interest_rate: z.number().min(0).optional(),
  fifty_fifty: z.boolean().default(false),
  notes: z.string().optional(),
  payment_notes: z.string().optional(),
  landing_color: z.string().default("#4767ED"),
  enable_accept_button: z.boolean().default(true),
  items: z.array(z.object({
    id: z.string().optional(),
    name: z.string().min(1, "O nome do serviço é obrigatório"),
    description: z.string().optional(),
    quantity: z.number().min(1, "A quantidade deve ser pelo menos 1"),
    price: z.number().min(0, "O preço deve ser maior ou igual a zero"),
    total: z.number(),
    service_id: z.string().optional(),
  })).min(1, "Adicione pelo menos um serviço"),
});

type ProposalFormValues = z.infer<typeof proposalSchema>;

interface EditProposalFormProps {
  proposal: Proposal;
  onSuccess: () => void;
}

export function EditProposalForm({ proposal, onSuccess }: EditProposalFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      title: proposal.title || "",
      client_id: proposal.client_id || "",
      valid_until: proposal.valid_until ? new Date(proposal.valid_until).toISOString().split('T')[0] : "",
      payment_terms: proposal.payment_terms || "à vista",
      installment_period: proposal.installment_period || undefined,
      interest_rate: proposal.interest_rate || undefined,
      fifty_fifty: proposal.fifty_fifty || false,
      notes: proposal.notes || "",
      payment_notes: proposal.custom_attributes?.payment_notes || "",
      landing_color: proposal.custom_attributes?.landing_color || "#4767ED",
      enable_accept_button: proposal.enable_accept_button !== undefined ? proposal.enable_accept_button : true,
      items: proposal.items || [],
    },
  });

  const steps = [
    { number: 1, title: "Informações Básicas", component: StepBasicInfo },
    { number: 2, title: "Termos de Pagamento", component: StepPaymentTerms },
    { number: 3, title: "Personalização", component: StepCustomization },
    { number: 4, title: "Serviços", component: StepServices },
  ];

  const onSubmit = async (values: ProposalFormValues) => {
    console.log("Submitting proposal with values:", values);
    setIsLoading(true);
    try {
      const total_value = values.items.reduce((sum, item) => sum + item.total, 0);
      
      const { error: proposalError } = await supabase
        .from("proposals")
        .update({
          title: values.title,
          client_id: values.client_id,
          valid_until: values.valid_until,
          payment_terms: values.payment_terms,
          installment_period: values.installment_period,
          interest_rate: values.interest_rate,
          fifty_fifty: values.fifty_fifty,
          notes: values.notes,
          is_public: true,
          requires_password: false,
          access_password: null,
          enable_accept_button: values.enable_accept_button,
          total_value: total_value,
          updated_at: new Date().toISOString(),
          custom_attributes: {
            payment_notes: values.payment_notes,
            landing_color: values.landing_color
          }
        })
        .eq("id", proposal.id);

      if (proposalError) {
        console.error("Error updating proposal:", proposalError);
        throw proposalError;
      }

      // Excluir itens antigos
      const { error: deleteItemsError } = await supabase
        .from("proposal_items")
        .delete()
        .eq("proposal_id", proposal.id);

      if (deleteItemsError) {
        console.error("Error deleting old items:", deleteItemsError);
        throw deleteItemsError;
      }

      // Inserir novos itens
      if (values.items.length > 0) {
        const items = values.items.map(item => ({
          proposal_id: proposal.id,
          name: item.name,
          description: item.description || null,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          service_id: item.service_id || null,
        }));

        const { error: insertItemsError } = await supabase
          .from("proposal_items")
          .insert(items);

        if (insertItemsError) {
          console.error("Error inserting new items:", insertItemsError);
          throw insertItemsError;
        }
      }

      toast({
        title: "Proposta atualizada",
        description: "A proposta foi atualizada com sucesso.",
      });

      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      queryClient.invalidateQueries({ queryKey: ["proposal", proposal.id] });
      onSuccess(); // Fechar o dialog
    } catch (error) {
      console.error("Erro ao atualizar proposta:", error);
      toast({
        title: "Erro ao atualizar proposta",
        description: "Ocorreu um erro ao atualizar a proposta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const validateCurrentStep = async () => {
    let fieldsToValidate: (keyof ProposalFormValues)[] = [];
    
    switch (currentStep) {
      case 1:
        fieldsToValidate = ["title", "client_id", "valid_until"];
        break;
      case 2:
        fieldsToValidate = ["payment_terms"];
        break;
      case 3:
        fieldsToValidate = ["landing_color"];
        break;
      case 4:
        fieldsToValidate = ["items"];
        break;
    }

    return await form.trigger(fieldsToValidate);
  };

  const handleStepClick = async (stepNumber: number) => {
    // Se está tentando ir para um step anterior, permite
    if (stepNumber < currentStep) {
      setCurrentStep(stepNumber);
      return;
    }

    // Se está tentando ir para o próximo step, valida o atual
    if (stepNumber === currentStep + 1) {
      const isValid = await validateCurrentStep();
      if (isValid) {
        setCurrentStep(stepNumber);
      } else {
        const errors = form.formState.errors;
        console.log("Form errors:", errors);
      }
    }

    // Permite ir para qualquer step sem validação (navegação livre)
    if (stepNumber !== currentStep + 1) {
      setCurrentStep(stepNumber);
    }
  };

  const handleNext = async () => {
    console.log("Current step:", currentStep);
    console.log("Form values:", form.getValues());
    
    if (currentStep === 4) {
      // No último step, fazer submit
      console.log("Attempting to submit form...");
      const formValues = form.getValues();
      
      if (formValues.items.length === 0) {
        toast({
          title: "Atenção",
          description: "Adicione pelo menos um serviço antes de finalizar.",
          variant: "destructive",
        });
        return;
      }
      
      // Usar handleSubmit para garantir validação completa
      const isFormValid = await form.trigger();
      console.log("Form validation result:", isFormValid);
      
      if (isFormValid) {
        await onSubmit(formValues);
      } else {
        console.log("Form validation failed:", form.formState.errors);
        toast({
          title: "Erro de validação",
          description: "Por favor, corrija os erros no formulário antes de continuar.",
          variant: "destructive",
        });
      }
    } else {
      // Validar step atual antes de avançar
      const isValid = await validateCurrentStep();
      console.log("Validation result:", isValid);
      
      if (!isValid) {
        const errors = form.formState.errors;
        console.log("Form errors:", errors);
        return;
      }
      
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium cursor-pointer ${
                currentStep >= step.number
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
              onClick={() => handleStepClick(step.number)}
            >
              {step.number}
            </div>
            <span 
              className={`ml-2 text-sm cursor-pointer ${
                currentStep >= step.number ? "text-blue-600 font-medium" : "text-gray-500"
              }`}
              onClick={() => handleStepClick(step.number)}
            >
              {step.title}
            </span>
            {index < steps.length - 1 && (
              <div className={`w-12 h-px mx-4 ${
                currentStep > step.number ? "bg-blue-600" : "bg-gray-200"
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Etapa {currentStep}: {steps[currentStep - 1].title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CurrentStepComponent form={form} />
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Anterior
        </Button>
        
        <Button
          type="button"
          onClick={handleNext}
          disabled={isLoading}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {currentStep === 4 ? "Atualizar Proposta" : "Próximo"}
          {currentStep !== 4 && <ArrowRight className="h-4 w-4 ml-2" />}
        </Button>
      </div>
    </div>
  );
}
