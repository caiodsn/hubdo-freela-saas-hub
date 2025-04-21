import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import PlanFeaturesEditor from "./PlanFeaturesEditor";
import type { Plan, PlanFeature } from "@/types";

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

interface EditPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPlanUpdated: () => void;
  plan: Plan;
}

// List of available features in the system
const availableFeatures = [
  { id: "proposals", name: "Propostas" },
  { id: "contracts", name: "Contratos" },
  { id: "clients", name: "Clientes" },
  { id: "services", name: "Serviços" },
  { id: "projects", name: "Projetos" },
  { id: "finances", name: "Finanças" },
];

export default function EditPlanDialog({
  open,
  onOpenChange,
  onPlanUpdated,
  plan,
}: EditPlanDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "monthly" as const,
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

  useEffect(() => {
    if (plan) {
      // Convert plan.features to the format expected by the form
      const formattedFeatures = availableFeatures.map(feature => {
        // Ensure we're treating plan.features as an array of PlanFeature objects
        const planFeatures = Array.isArray(plan.features) ? plan.features as PlanFeature[] : [];
        const existingFeature = planFeatures.find(f => f.name === feature.id);
        return {
          name: feature.id,
          enabled: existingFeature ? existingFeature.enabled : false
        };
      });

      form.reset({
        name: plan.name,
        description: plan.description || "",
        type: plan.type as "monthly" | "quarterly" | "trial" | "biannual" | "annual",
        price: plan.price || 0,
        trial_days: plan.trial_days || 0,
        checkout_url: plan.checkout_url || "",
        is_active: plan.is_active,
        features: formattedFeatures,
      });
    }
  }, [plan, form]);

  const planType = form.watch("type");

  const onSubmit = async (values: PlanFormValues) => {
    try {
      setIsSubmitting(true);

      // Filter features to only include activated ones
      const activeFeatures = values.features.filter(feature => feature.enabled);

      const { error } = await supabase
        .from("plans")
        .update({
          name: values.name,
          description: values.description || null,
          type: values.type,
          price: values.price,
          trial_days: values.trial_days || null,
          checkout_url: values.checkout_url || null,
          is_active: values.is_active,
          features: activeFeatures,
        })
        .eq("id", plan.id);

      if (error) throw error;
      onPlanUpdated();
      toast.success("Plano atualizado com sucesso");
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating plan:", error);
      toast.error("Falha ao atualizar plano");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Plano</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome do plano" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="trial">Trial</SelectItem>
                        <SelectItem value="monthly">Mensal</SelectItem>
                        <SelectItem value="quarterly">Trimestral</SelectItem>
                        <SelectItem value="biannual">Semestral</SelectItem>
                        <SelectItem value="annual">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descrição do plano"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {planType === "trial" ? (
                <FormField
                  control={form.control}
                  name="trial_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dias de Trial</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          value={field.value?.toString() || "14"}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione os dias" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="3">3 dias</SelectItem>
                            <SelectItem value="7">7 dias</SelectItem>
                            <SelectItem value="14">14 dias</SelectItem>
                            <SelectItem value="30">30 dias</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preço</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0.00"
                          {...field}
                          value={field.value || 0}
                          onChange={(e) => {
                            field.onChange(parseFloat(e.target.value) || 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {planType !== "trial" && (
                <FormField
                  control={form.control}
                  name="checkout_url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL de Checkout</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Status do Plano</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Planos ativos ficam visíveis para novos usuários
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="border rounded-md p-4">
              <h3 className="font-medium mb-4">Recursos do Plano</h3>
              <PlanFeaturesEditor 
                control={form.control}
                features={availableFeatures}
              />
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
