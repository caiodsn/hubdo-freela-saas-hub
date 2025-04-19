
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const proposalFormSchema = z.object({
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
  custom_attributes: z.array(z.object({
    key: z.string(),
    value: z.string()
  })).optional(),
});

interface ProposalFormProps {
  onSuccess: () => void;
}

export function ProposalForm({ onSuccess }: ProposalFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof proposalFormSchema>>({
    resolver: zodResolver(proposalFormSchema),
    defaultValues: {
      is_public: true,
      requires_password: false,
      enable_accept_button: true,
      fifty_fifty: false,
    },
  });

  const { data: clients, isLoading: loadingClients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("status", "active");
      
      if (error) throw error;
      return data;
    },
  });

  const onSubmit = async (values: z.infer<typeof proposalFormSchema>) => {
    try {
      // Ensure all required fields are included with proper types
      const proposalData = {
        title: values.title, // Required field, ensure it's included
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
        total_value: 0,
        user_id: (await supabase.auth.getUser()).data.user?.id || "",
        custom_attributes: values.custom_attributes,
      };

      const { error } = await supabase.from("proposals").insert(proposalData);

      if (error) throw error;

      toast({
        title: "Proposta criada",
        description: "A proposta foi criada com sucesso.",
      });

      onSuccess();
    } catch (error) {
      console.error("Error creating proposal:", error);
      toast({
        title: "Erro ao criar proposta",
        description: "Ocorreu um erro ao criar a proposta. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Título da Proposta</FormLabel>
              <FormControl>
                <Input placeholder="Digite o título da proposta" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="client_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {loadingClients ? (
                    <SelectItem value="loading" disabled>
                      Carregando clientes...
                    </SelectItem>
                  ) : (
                    clients?.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.type === "business"
                          ? client.trading_name || client.company_name
                          : `${client.first_name} ${client.last_name}`}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="valid_until"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Validade</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="payment_terms"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Forma de Pagamento</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a forma de pagamento" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="à vista">À Vista</SelectItem>
                    <SelectItem value="parcelado">Parcelado</SelectItem>
                    <SelectItem value="50/50">50/50</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {form.watch("payment_terms") === "parcelado" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="installment_period"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Período de Parcelamento</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o período" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="2x">2x</SelectItem>
                      <SelectItem value="3x">3x</SelectItem>
                      <SelectItem value="4x">4x</SelectItem>
                      <SelectItem value="5x">5x</SelectItem>
                      <SelectItem value="6x">6x</SelectItem>
                      <SelectItem value="12x">12x</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="interest_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Taxa de Juros (%)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Digite a taxa de juros"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <FormField
              control={form.control}
              name="is_public"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="!mt-0">Proposta Pública</FormLabel>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="enable_accept_button"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="!mt-0">Permitir Aceite</FormLabel>
                </FormItem>
              )}
            />
          </div>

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
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Digite observações adicionais"
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onSuccess()}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Criar Proposta
          </Button>
        </div>
      </form>
    </Form>
  );
}
