
import React, { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Plan } from "@/types";
import { BasicInfoStep } from "./steps/BasicInfoStep";
import { PriceInfoStep } from "./steps/PriceInfoStep";
import { FeaturesStep, availableFeatures } from "./steps/FeaturesStep";

const planSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  type: z.enum(["trial", "monthly", "quarterly", "biannual", "annual"]),
  price: z.number().min(0, "Preço deve ser positivo"),
  trial_days: z.number().min(0, "Dias de trial devem ser positivos").optional(),
  checkout_url: z.string().url("URL inválida").optional().or(z.literal("")),
  is_active: z.boolean().default(true),
  features: z.array(
    z.object({
      name: z.string(),
      enabled: z.boolean()
    })
  ).default([]),
});

type PlanFormValues = z.infer<typeof planSchema>;

interface AddPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPlanAdded: () => void;
}

export default function AddPlanDialog({
  open,
  onOpenChange,
  onPlanAdded,
}: AddPlanDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState("basic");

  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "monthly",
      price: 0,
      trial_days: 0,
      checkout_url: "",
      is_active: true,
      features: availableFeatures.map(feature => ({
        name: feature.id,
        enabled: false
      })),
    },
  });

  const onSubmit = async (values: PlanFormValues) => {
    try {
      setIsSubmitting(true);

      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        toast.error("Você precisa estar autenticado para adicionar planos");
        return;
      }

      // Filter features to only include activated ones when saving to the database
      const activeFeatures = values.features.filter(feature => feature.enabled);

      const { error } = await supabase
        .from("plans")
        .insert({
          name: values.name,
          description: values.description || null,
          type: values.type,
          price: values.price,
          trial_days: values.trial_days || null,
          checkout_url: values.checkout_url || null,
          is_active: values.is_active,
          features: activeFeatures,
          user_id: session.user.id,
        });

      if (error) throw error;
      
      onPlanAdded();
      form.reset();
      setCurrentStep("basic");
      onOpenChange(false);
      toast.success("Plano adicionado com sucesso");
    } catch (error: any) {
      console.error("Error adding plan:", error);
      toast.error(`Falha ao adicionar plano: ${error.message || "Erro desconhecido"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmission = (e: React.FormEvent) => {
    if (currentStep !== "features") {
      e.preventDefault();
    }
  };

  const nextStep = (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (currentStep === "basic") {
      form.trigger(["name", "type"]).then((isValid) => {
        if (isValid) setCurrentStep("price");
      });
    } else if (currentStep === "price") {
      const planType = form.getValues("type");
      if (planType === "trial") {
        form.trigger(["trial_days"]).then((isValid) => {
          if (isValid) setCurrentStep("features");
        });
      } else {
        form.trigger(["price"]).then((isValid) => {
          if (isValid) setCurrentStep("features");
        });
      }
    }
  };

  const prevStep = (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (currentStep === "price") setCurrentStep("basic");
    if (currentStep === "features") setCurrentStep("price");
  };

  // Calculate progress based on current step
  const getStepProgress = () => {
    switch (currentStep) {
      case "basic": return 33;
      case "price": return 66;
      case "features": return 100;
      default: return 0;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-hidden flex flex-col gap-4 p-6 rounded-xl shadow-lg bg-white">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-xl font-bold text-gray-800">Adicionar Novo Plano</DialogTitle>
          <DialogDescription className="text-gray-600">
            Preencha as informações do plano em 3 etapas
          </DialogDescription>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-2.5 mt-4">
            <div 
              className="bg-primary h-2.5 rounded-full transition-all duration-300 ease-in-out" 
              style={{ width: `${getStepProgress()}%` }}
            ></div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form 
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col flex-1 overflow-hidden"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && currentStep !== 'features') {
                e.preventDefault();
              }
            }}
          >
            <Tabs 
              value={currentStep} 
              className="flex flex-col flex-1 overflow-hidden" 
              onValueChange={setCurrentStep}
            >
              <TabsList className="grid w-full grid-cols-3 p-1 rounded-lg bg-gray-100 mb-4">
                <TabsTrigger 
                  value="basic" 
                  disabled={isSubmitting}
                  className="data-[state=active]:bg-white data-[state=active]:shadow-md py-2"
                >
                  1. Informações Básicas
                </TabsTrigger>
                <TabsTrigger 
                  value="price" 
                  disabled={isSubmitting}
                  className="data-[state=active]:bg-white data-[state=active]:shadow-md py-2"
                >
                  2. Preço
                </TabsTrigger>
                <TabsTrigger 
                  value="features" 
                  disabled={isSubmitting}
                  className="data-[state=active]:bg-white data-[state=active]:shadow-md py-2"
                >
                  3. Recursos
                </TabsTrigger>
              </TabsList>

              <div className="flex-1 overflow-hidden">
                <ScrollArea className="flex-1 h-[420px] pr-4">
                  <div className="p-4">
                    <TabsContent value="basic" className="mt-0 focus-visible:outline-none">
                      <BasicInfoStep form={form} />
                    </TabsContent>

                    <TabsContent value="price" className="mt-0 focus-visible:outline-none">
                      <PriceInfoStep form={form} />
                    </TabsContent>

                    <TabsContent value="features" className="mt-0 focus-visible:outline-none">
                      <FeaturesStep form={form} />
                    </TabsContent>
                  </div>
                </ScrollArea>
              </div>
            </Tabs>

            <div className="pt-6 mt-auto border-t border-gray-100 flex justify-between space-x-4">
              {currentStep !== "basic" && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={prevStep} 
                  disabled={isSubmitting}
                  className="px-6 bg-white hover:bg-gray-50 border border-gray-200"
                >
                  Anterior
                </Button>
              )}
              
              <div className="ml-auto">
                {currentStep !== "features" ? (
                  <Button 
                    type="button" 
                    onClick={nextStep} 
                    disabled={isSubmitting}
                    className="px-6 bg-primary hover:bg-primary/90 text-white"
                  >
                    Próximo
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-6 bg-primary hover:bg-primary/90 text-white"
                  >
                    {isSubmitting ? "Salvando..." : "Salvar Plano"}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
