
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Proposal } from "@/types";

import { Step1BasicInfo } from "./steps/Step1BasicInfo";
import { Step2PaymentInfo } from "./steps/Step2PaymentInfo";
import { Step3ServicesInfo } from "./steps/Step3ServicesInfo";
import { Step4NotesAndSettings } from "./steps/Step4NotesAndSettings";

// Esquema de validação completo para a proposta
const proposalSchema = z.object({
  title: z.string().min(1, "O título é obrigatório"),
  client_id: z.string().min(1, "Selecione um cliente"),
  valid_until: z.string().min(1, "Informe a data de validade"),
  payment_terms: z.string().min(1, "Selecione a forma de pagamento"),
  installment_period: z.string().optional(),
  interest_rate: z.number().min(0).optional(),
  fifty_fifty: z.boolean().default(false),
  notes: z.string().optional(),
  is_public: z.boolean().default(true),
  requires_password: z.boolean().default(false),
  access_password: z.string().optional(),
  enable_accept_button: z.boolean().default(true),
  items: z.array(z.object({
    id: z.string().optional(),
    name: z.string().min(1, "O nome do serviço é obrigatório"),
    description: z.string().optional(),
    quantity: z.number().min(1, "A quantidade deve ser pelo menos 1"),
    price: z.number().min(0, "O preço deve ser maior ou igual a zero"),
    total: z.number(),
    service_id: z.string().optional(),
  })).default([]),
});

type ProposalFormValues = z.infer<typeof proposalSchema>;

interface ProposalStepFormProps {
  onSuccess: () => void;
  initialData?: Proposal;
  isEditing?: boolean;
}

export function ProposalStepForm({ onSuccess, initialData, isEditing = false }: ProposalStepFormProps) {
  const [activeStep, setActiveStep] = useState("step1");
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const defaultValues: Partial<ProposalFormValues> = {
    title: initialData?.title || "",
    client_id: initialData?.client_id || "",
    valid_until: initialData?.valid_until ? new Date(initialData.valid_until).toISOString().split('T')[0] : "",
    payment_terms: initialData?.payment_terms || "à vista",
    installment_period: initialData?.installment_period ? initialData.installment_period.toString() : undefined, // Convert number to string
    interest_rate: initialData?.interest_rate || undefined,
    fifty_fifty: initialData?.fifty_fifty || false,
    notes: initialData?.notes || "",
    is_public: initialData?.is_public !== undefined ? initialData.is_public : true,
    requires_password: initialData?.requires_password || false,
    access_password: initialData?.access_password || "",
    enable_accept_button: initialData?.enable_accept_button !== undefined ? initialData.enable_accept_button : true,
    items: initialData?.items || [],
  };

  const form = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues,
  });

  const onSubmit = async (values: ProposalFormValues) => {
    setIsLoading(true);
    try {
      // Calcular o valor total da proposta
      const total_value = values.items.reduce((sum, item) => sum + item.total, 0);
      
      if (isEditing && initialData) {
        // Atualizar proposta existente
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
            is_public: values.is_public,
            requires_password: values.requires_password,
            access_password: values.access_password,
            enable_accept_button: values.enable_accept_button,
            total_value: total_value,
          })
          .eq("id", initialData.id);

        if (proposalError) throw proposalError;

        // Excluir itens antigos
        const { error: deleteItemsError } = await supabase
          .from("proposal_items")
          .delete()
          .eq("proposal_id", initialData.id);

        if (deleteItemsError) throw deleteItemsError;

        // Inserir novos itens
        const items = values.items.map(item => ({
          proposal_id: initialData.id,
          name: item.name,
          description: item.description || null,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          service_id: item.service_id || null,
        }));

        if (items.length > 0) {
          const { error: insertItemsError } = await supabase
            .from("proposal_items")
            .insert(items);

          if (insertItemsError) throw insertItemsError;
        }

        toast({
          title: "Proposta atualizada",
          description: "A proposta foi atualizada com sucesso.",
        });
      } else {
        // Criar nova proposta
        const { data: proposalData, error: proposalError } = await supabase
          .from("proposals")
          .insert({
            title: values.title,
            client_id: values.client_id,
            valid_until: values.valid_until,
            payment_terms: values.payment_terms,
            installment_period: values.installment_period,
            interest_rate: values.interest_rate,
            fifty_fifty: values.fifty_fifty,
            notes: values.notes,
            is_public: values.is_public,
            requires_password: values.requires_password,
            access_password: values.access_password,
            enable_accept_button: values.enable_accept_button,
            status: "draft",
            total_value: total_value,
            user_id: (await supabase.auth.getUser()).data.user?.id || "",
          })
          .select()
          .single();

        if (proposalError) throw proposalError;

        // Inserir itens
        if (values.items.length > 0 && proposalData) {
          const items = values.items.map(item => ({
            proposal_id: proposalData.id,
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

          if (insertItemsError) throw insertItemsError;
        }

        toast({
          title: "Proposta criada",
          description: "A proposta foi criada com sucesso.",
        });
      }

      onSuccess();
    } catch (error) {
      console.error("Erro ao salvar proposta:", error);
      toast({
        title: "Erro ao salvar proposta",
        description: "Ocorreu um erro ao salvar a proposta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    switch (activeStep) {
      case "step1":
        // Validar campos do passo 1 antes de avançar
        if (form.getValues("title") && form.getValues("client_id")) {
          setActiveStep("step2");
        } else {
          form.trigger(["title", "client_id"]);
        }
        break;
      case "step2":
        // Validar campos do passo 2 antes de avançar
        if (form.getValues("valid_until") && form.getValues("payment_terms")) {
          setActiveStep("step3");
        } else {
          form.trigger(["valid_until", "payment_terms"]);
        }
        break;
      case "step3":
        // Avançar para o passo 4
        setActiveStep("step4");
        break;
      default:
        break;
    }
  };

  const prevStep = () => {
    switch (activeStep) {
      case "step2":
        setActiveStep("step1");
        break;
      case "step3":
        setActiveStep("step2");
        break;
      case "step4":
        setActiveStep("step3");
        break;
      default:
        break;
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Tabs value={activeStep} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="step1" onClick={() => setActiveStep("step1")}>
            1. Básico
          </TabsTrigger>
          <TabsTrigger value="step2" onClick={() => setActiveStep("step2")}>
            2. Pagamento
          </TabsTrigger>
          <TabsTrigger value="step3" onClick={() => setActiveStep("step3")}>
            3. Serviços
          </TabsTrigger>
          <TabsTrigger value="step4" onClick={() => setActiveStep("step4")}>
            4. Finalizar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="step1" className="space-y-4 py-4">
          <Step1BasicInfo form={form} />
        </TabsContent>

        <TabsContent value="step2" className="space-y-4 py-4">
          <Step2PaymentInfo form={form} />
        </TabsContent>

        <TabsContent value="step3" className="space-y-4 py-4">
          <Step3ServicesInfo form={form} />
        </TabsContent>

        <TabsContent value="step4" className="space-y-4 py-4">
          <Step4NotesAndSettings form={form} />
        </TabsContent>
      </Tabs>

      <div className="flex justify-between mt-6">
        {activeStep !== "step1" && (
          <Button type="button" variant="outline" onClick={prevStep}>
            Anterior
          </Button>
        )}
        {activeStep === "step1" && (
          <div></div>
        )}
        
        {activeStep !== "step4" ? (
          <Button type="button" onClick={nextStep}>
            Próximo
          </Button>
        ) : (
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Atualizar Proposta" : "Criar Proposta"}
          </Button>
        )}
      </div>
    </form>
  );
}
