
import { UseFormReturn } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

interface CreateStep4FinalizeInfoProps {
  form: UseFormReturn<any>;
}

export function CreateStep4FinalizeInfo({ form }: CreateStep4FinalizeInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Finalizar Proposta</h3>
        <p className="text-sm text-muted-foreground">
          Configure as informações finais e personalize a proposta.
        </p>
      </div>

      <div className="space-y-6">
        <Form {...form}>
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Digite observações adicionais, termos de pagamento, informações sobre nota fiscal, etc."
                    className="min-h-[120px]"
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
            name="payment_notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Informações de Pagamento e Nota Fiscal</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Informações sobre regras de pagamento, emissão de nota fiscal, dados bancários, etc."
                    className="min-h-[100px]"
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
            name="landing_color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cor da Landing Page</FormLabel>
                <FormControl>
                  <Input
                    type="color"
                    {...field}
                    value={field.value || "#4767ED"}
                    className="w-20 h-10"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-4">Configurações</h4>
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="enable_accept_button"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <div>
                      <FormLabel>Permitir Aceite Online</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Se ativado, o cliente poderá aceitar a proposta online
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
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Nota:</strong> Todas as propostas são públicas e não requerem senha para acesso.
                </p>
              </div>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}
