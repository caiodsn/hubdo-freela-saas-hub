
import { UseFormReturn } from "react-hook-form";
import PlanFeaturesEditor from "../PlanFeaturesEditor";
import { Plan } from "@/types";

export interface FeaturesStepProps {
  form: UseFormReturn<any>;
  plan?: Plan;
  onPlanUpdate?: (updatedPlan: Partial<Plan>) => void;
  onFeatureChange?: (featureId: string, included: boolean) => void;
}

export const availableFeatures = [
  { id: "proposals", name: "Propostas" },
  { id: "contracts", name: "Contratos" },
  { id: "clients", name: "Clientes" },
  { id: "services", name: "Serviços" },
  { id: "projects", name: "Projetos" },
  { id: "finances", name: "Finanças" },
];

export const FeaturesStep = ({ form }: FeaturesStepProps) => {
  // Calculate how many features are enabled
  const features = form.watch("features") || [];
  const enabledFeaturesCount = features.filter((f: any) => f.enabled).length;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium">Recursos do Plano</h3>
        <div className="text-sm text-gray-500">
          {enabledFeaturesCount} de {availableFeatures.length} recursos selecionados
        </div>
      </div>
      
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-4">
        <p className="text-sm text-gray-600">
          Selecione os recursos que estarão disponíveis neste plano. Apenas os recursos ativados serão incluídos.
        </p>
      </div>
      
      <div className="border rounded-md p-4">
        <PlanFeaturesEditor 
          control={form.control}
          features={availableFeatures}
        />
      </div>
    </div>
  );
};
