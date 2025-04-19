
import React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { generatePassword } from '@/utils/passwordUtils';
import { Separator } from '@/components/ui/separator';
import { Client } from '@/types/clients';

const formSchema = z.object({
  company_name: z.string().optional(),
  trading_name: z.string().min(1, { message: "Nome Fantasia é obrigatório" }),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  cnpj: z.string().min(1, { message: "CNPJ é obrigatório" }),
  address: z.string().optional(),
  partner_name: z.string().optional(),
  partner_cpf: z.string().optional(),
  decision_maker_name: z.string().optional(),
  website: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  tiktok: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

interface BusinessClientEditFormProps {
  client: Client;
  onSuccess: () => void;
}

export const BusinessClientEditForm: React.FC<BusinessClientEditFormProps> = ({ 
  client, 
  onSuccess 
}) => {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      company_name: client.company_name || "",
      trading_name: client.trading_name || "",
      email: client.email || "",
      phone: client.phone || "",
      cnpj: client.cnpj || "",
      address: client.address || "",
      partner_name: client.partner_name || "",
      partner_cpf: client.partner_cpf || "",
      decision_maker_name: client.decision_maker_name || "",
      website: client.website || "",
      instagram: client.instagram || "",
      facebook: client.facebook || "",
      tiktok: client.tiktok || "",
      password: client.password || generatePassword(10),
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const { error } = await supabase
        .from('clients')
        .update({
          company_name: values.company_name,
          trading_name: values.trading_name,
          email: values.email,
          phone: values.phone,
          cnpj: values.cnpj,
          address: values.address,
          partner_name: values.partner_name,
          partner_cpf: values.partner_cpf,
          decision_maker_name: values.decision_maker_name,
          website: values.website,
          instagram: values.instagram,
          facebook: values.facebook,
          tiktok: values.tiktok,
          password: values.password,
          // We don't need to update user_id or type here since they shouldn't change
        })
        .eq('id', client.id);

      if (error) throw error;
      
      toast({
        title: "Cliente atualizado",
        description: "Os dados do cliente foram atualizados com sucesso",
      });
      
      onSuccess();
    } catch (error) {
      console.error("Error updating client:", error);
      toast({
        title: "Erro ao atualizar cliente",
        description: "Não foi possível atualizar os dados do cliente. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="company_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome Empresarial</FormLabel>
                <FormControl>
                  <Input placeholder="Nome Empresarial" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="trading_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome Fantasia*</FormLabel>
                <FormControl>
                  <Input placeholder="Nome Fantasia" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email*</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="email@empresa.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone/WhatsApp</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="(00) 0 0000-0000" 
                    {...field}
                    onInput={(e) => {
                      const input = e.currentTarget;
                      const value = input.value.replace(/\D/g, '');
                      
                      if (value.length <= 11) {
                        let formattedValue = '';
                        
                        if (value.length > 0) {
                          formattedValue += `(${value.substring(0, 2)}`;
                        }
                        if (value.length > 2) {
                          formattedValue += `) ${value.substring(2, 3)}`;
                        }
                        if (value.length > 3) {
                          formattedValue += ` ${value.substring(3, 7)}`;
                        }
                        if (value.length > 7) {
                          formattedValue += `-${value.substring(7, 11)}`;
                        }
                        
                        field.onChange(formattedValue);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="cnpj"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CNPJ*</FormLabel>
              <FormControl>
                <Input 
                  placeholder="00.000.000/0000-00" 
                  {...field}
                  onInput={(e) => {
                    const input = e.currentTarget;
                    const value = input.value.replace(/\D/g, '');
                    
                    if (value.length <= 14) {
                      let formattedValue = '';
                      
                      if (value.length > 0) {
                        formattedValue += `${value.substring(0, 2)}`;
                      }
                      if (value.length > 2) {
                        formattedValue += `.${value.substring(2, 5)}`;
                      }
                      if (value.length > 5) {
                        formattedValue += `.${value.substring(5, 8)}`;
                      }
                      if (value.length > 8) {
                        formattedValue += `/${value.substring(8, 12)}`;
                      }
                      if (value.length > 12) {
                        formattedValue += `-${value.substring(12, 14)}`;
                      }
                      
                      field.onChange(formattedValue);
                    }
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Endereço</FormLabel>
              <FormControl>
                <Input placeholder="Endereço completo" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />
        <h3 className="text-md font-medium">Informações Adicionais</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="partner_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do Sócio</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do sócio" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="partner_cpf"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CPF do Sócio</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="000.000.000-00" 
                    {...field}
                    onInput={(e) => {
                      const input = e.currentTarget;
                      const value = input.value.replace(/\D/g, '');
                      
                      if (value.length <= 11) {
                        let formattedValue = '';
                        
                        if (value.length > 0) {
                          formattedValue += `${value.substring(0, 3)}`;
                        }
                        if (value.length > 3) {
                          formattedValue += `.${value.substring(3, 6)}`;
                        }
                        if (value.length > 6) {
                          formattedValue += `.${value.substring(6, 9)}`;
                        }
                        if (value.length > 9) {
                          formattedValue += `-${value.substring(9, 11)}`;
                        }
                        
                        field.onChange(formattedValue);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="decision_maker_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do Decisor</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do decisor" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Site</FormLabel>
                <FormControl>
                  <Input placeholder="www.exemplo.com.br" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />
        <h3 className="text-md font-medium">Redes Sociais</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="instagram"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Instagram</FormLabel>
                <FormControl>
                  <Input placeholder="@usuário" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="facebook"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Facebook</FormLabel>
                <FormControl>
                  <Input placeholder="@usuário" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tiktok"
            render={({ field }) => (
              <FormItem>
                <FormLabel>TikTok</FormLabel>
                <FormControl>
                  <Input placeholder="@usuário" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />
        <h3 className="text-md font-medium">Dados de Login</h3>

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input {...field} type="text" />
                </FormControl>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.setValue("password", generatePassword(10))}
                >
                  Gerar
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit">Salvar Alterações</Button>
        </div>
      </form>
    </Form>
  );
};
