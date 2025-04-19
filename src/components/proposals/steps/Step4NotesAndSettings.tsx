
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface Step4NotesAndSettingsProps {
  form: UseFormReturn<any>;
}

export function Step4NotesAndSettings({ form }: Step4NotesAndSettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Observações e Configurações</h3>
        <p className="text-sm text-muted-foreground">
          Adicione observações e configure opções adicionais para a proposta.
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
                    placeholder="Digite observações adicionais"
                    className="min-h-[120px]"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-4">Configurações de Visibilidade</h4>
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="is_public"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <div>
                      <FormLabel>Proposta Pública</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Se desativado, a proposta será protegida por senha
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

              {!form.watch("is_public") && (
                <FormField
                  control={form.control}
                  name="access_password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha de Acesso</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Digite a senha de acesso"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="enable_accept_button"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <div>
                      <FormLabel>Permitir Aceite</FormLabel>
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
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}
