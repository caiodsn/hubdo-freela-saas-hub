
import React from "react";
import { Control } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";

interface Feature {
  id: string;
  name: string;
}

interface PlanFeaturesEditorProps {
  control: Control<any>;
  features: Feature[];
}

export default function PlanFeaturesEditor({
  control,
  features,
}: PlanFeaturesEditorProps) {
  return (
    <div className="space-y-4">
      {features.map((feature, index) => (
        <FormField
          key={feature.id}
          control={control}
          name={`features.${index}.enabled`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
              <div>
                <FormLabel className="font-medium">{feature.name}</FormLabel>
                <p className="text-sm text-gray-500">
                  {field.value ? "Ativado" : "Desativado"}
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
      ))}
    </div>
  );
}
