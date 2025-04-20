
import { UseFormReturn } from "react-hook-form";
import PlanFeaturesEditor from "../PlanFeaturesEditor";

type FeaturesStepProps = {
  form: UseFormReturn<any>;
};

export const availableFeatures = [
  { id: "proposals", name: "Propostas" },
  { id: "contracts", name: "Contratos" },
  { id: "clients", name: "Clientes" },
  { id: "services", name: "Serviços" },
  { id: "projects", name: "Projetos" },
  { id: "finances", name: "Finanças" },
];

export const FeaturesStep = ({ form }: FeaturesStepProps) => {
  return (
    <div className="border rounded-md p-4">
      <h3 className="font-medium mb-4">Recursos do Plano</h3>
      <PlanFeaturesEditor 
        control={form.control}
        features={availableFeatures}
      />
    </div>
  );
};
