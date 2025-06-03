
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Proposal } from "@/types";

import { Step1BasicInfo } from "./steps/Step1BasicInfo";
import { Step2PaymentInfo } from "./steps/Step2PaymentInfo";
import { Step3ServicesInfo } from "./steps/Step3ServicesInfo";
import { EditStep4FinalizeInfo } from "./steps/EditStep4FinalizeInfo";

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
  })).default([]),
});

type ProposalFormValues = z.infer<typeof proposalSchema>;

interface EditProposalFormProps {
  proposal: Proposal;
  onSuccess: () => void;
}

export function EditProposalForm({ proposal, onSuccess }: EditProposalFormProps) {
  const [activeStep, setActiveStep] = useState("step1");
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const defaultValues: Partial<ProposalFormValues> = {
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
  };

  const form = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues,
  });

  const onSubmit = async (values: ProposalFormValues) => {
    console.log("Updating proposal with values:", values);
    
    setIsLoading(true);
    try {
      const total_value = values.items.reduce((sum, item) => sum + item.total, 0);
      console.log("Total value calculated:", total_value);
      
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

      console.log("Proposal updated successfully");

      // Excluir itens antigos
      const { error: deleteItemsError } = await supabase
        .from("proposal_items")
        .delete()
        .eq("proposal_id", proposal.id);

      if (deleteItemsError) {
        console.error("Error deleting old items:", deleteItemsError);
        throw deleteItemsError;
      }

      console.log("Old items deleted successfully");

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

        console.log("Inserting new items:", items);

        const { error: insertItemsError } = await supabase
          .from("proposal_items")
          .insert(items);

        if (insertItemsError) {
          console.error("Error inserting new items:", insertItemsError);
          throw insertItemsError;
        }

        console.log("New items inserted successfully");
      }

      toast({
        title: "Proposta atualizada",
        description: "A proposta foi atualizada com sucesso.",
      });

      // Invalidar cache das propostas
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      queryClient.invalidateQueries({ queryKey: ["proposal", proposal.id] });

      console.log("Operation completed successfully, calling onSuccess");
      onSuccess();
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

  const handleNext = async () => {
    switch (activeStep) {
      case "step1":
        const step1Valid = await form.trigger(["title", "client_id"]);
        if (step1Valid) {
          setActiveStep("step2");
        }
        break;
      case "step2":
        const step2Valid = await form.trigger(["valid_until", "payment_terms"]);
        if (step2Valid) {
          setActiveStep("step3");
        }
        break;
      case "step3":
        setActiveStep("step4");
        break;
      default:
        break;
    }
  };

  const handlePrevious = () => {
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

  const handleTabClick = (step: string) => {
    setActiveStep(step);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Tabs value={activeStep} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="step1" onClick={() => handleTabClick("step1")}>
            1. Básico
          </TabsTrigger>
          <TabsTrigger value="step2" onClick={() => handleTabClick("step2")}>
            2. Pagamento
          </TabsTrigger>
          <TabsTrigger value="step3" onClick={() => handleTabClick("step3")}>
            3. Serviços
          </TabsTrigger>
          <TabsTrigger value="step4" onClick={() => handleTabClick("step4")}>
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
          <EditStep4FinalizeInfo form={form} />
        </TabsContent>
      </Tabs>

      <div className="flex justify-between mt-6">
        {activeStep !== "step1" && (
          <Button type="button" variant="outline" onClick={handlePrevious}>
            Anterior
          </Button>
        )}
        {activeStep === "step1" && (
          <div></div>
        )}
        
        {activeStep !== "step4" ? (
          <Button type="button" onClick={handleNext}>
            Próximo
          </Button>
        ) : (
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Atualizar Proposta
          </Button>
        )}
      </div>
    </form>
  );
}
