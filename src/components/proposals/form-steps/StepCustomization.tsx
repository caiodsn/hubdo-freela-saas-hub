
import { UseFormReturn } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

interface StepCustomizationProps {
  form: UseFormReturn<any>;
}

export function StepCustomization({ form }: StepCustomizationProps) {
  return (
    <Form {...form}>
      <div className="space-y-6">
        <FormField
          control={form.control}
          name="landing_color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cor da Landing Page</FormLabel>
              <FormControl>
                <div className="flex items-center space-x-3">
                  <Input
                    type="color"
                    {...field}
                    className="w-16 h-10 p-1 border rounded"
                  />
                  <Input
                    type="text"
                    placeholder="#4767ED"
                    {...field}
                    className="flex-1"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="payment_notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Informações de Pagamento/Nota Fiscal</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Ex: Dados bancários, informações para emissão de nota fiscal, etc."
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações e Termos</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Termos e condições, observações importantes, etc."
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="enable_accept_button"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  Habilitar botão "Aceitar Proposta" na landing page
                </FormLabel>
              </div>
            </FormItem>
          )}
        />
      </div>
    </Form>
  );
}
