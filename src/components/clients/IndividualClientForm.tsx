import React, { useState } from 'react';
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
import { Check } from 'lucide-react';

const formSchema = z.object({
  first_name: z.string().min(1, { message: "Nome é obrigatório" }),
  last_name: z.string().optional(),
  cpf: z.string().min(11, { message: "CPF inválido" }),
  email: z.string().email({ message: "Email inválido" }),
  phone: z.string().optional(),
  address: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  tiktok: z.string().optional(),
  password: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres" }),
});

interface IndividualClientFormProps {
  onSuccess: () => void;
}

// Define the Step type
type Step = 'personal' | 'contact' | 'social';

// Define the STEPS object with titles
const STEPS = {
  personal: {
    title: 'Dados Pessoais',
    description: 'Preencha os dados básicos do cliente',
    fields: ['first_name', 'last_name', 'cpf'],
  },
  contact: {
    title: 'Contato',
    description: 'Informações de contato e endereço',
    fields: ['email', 'phone', 'address'],
  },
  social: {
    title: 'Redes Sociais e Acesso',
    description: 'Configure as redes sociais e dados de login',
    fields: ['instagram', 'facebook', 'tiktok', 'password'],
  },
};

export const IndividualClientForm: React.FC<IndividualClientFormProps> = ({ onSuccess }) => {
  const [currentStep, setCurrentStep] = useState<Step>('personal');
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      cpf: "",
      email: "",
      phone: "",
      address: "",
      instagram: "",
      facebook: "",
      tiktok: "",
      password: generatePassword(10),
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Only proceed with the submission if we're on the final step
    if (currentStep !== 'social') {
      console.log('Not on final step, skipping submission');
      return;
    }

    console.log('Final step reached, proceeding with client creation');
    
    try {
      // Get the current authenticated user's session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        throw new Error('Erro ao obter sessão do usuário');
      }
      
      if (!session?.user?.id) {
        console.error('No user ID found in session');
        throw new Error('Usuário não está autenticado');
      }
      
      const userId = session.user.id;
      console.log('Creating individual client for user ID:', userId);
      
      const { error } = await supabase.from('clients').insert({
        user_id: userId,
        type: 'individual',
        document_type: 'cpf',
        first_name: values.first_name,
        last_name: values.last_name,
        cpf: values.cpf,
        email: values.email,
        phone: values.phone,
        address: values.address,
        instagram: values.instagram,
        facebook: values.facebook,
        tiktok: values.tiktok,
        password: values.password,
      });

      if (error) {
        console.error("Database error:", error);
        throw error;
      }
      
      console.log('Individual client created successfully');
      onSuccess();
    } catch (error) {
      console.error("Error adding client:", error);
      toast({
        title: "Erro ao adicionar cliente",
        description: "Não foi possível adicionar o cliente. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleNext = async () => {
    const fields = STEPS[currentStep].fields as Array<keyof z.infer<typeof formSchema>>;
    
    const result = await form.trigger(fields);
    if (!result) return;

    if (currentStep === 'personal') {
      setCurrentStep('contact');
      // Reset the contact fields to prevent field values carrying over
      form.setValue('email', '');
      form.setValue('phone', '');
      form.setValue('address', '');
    } else if (currentStep === 'contact') {
      setCurrentStep('social');
      // Reset the social fields to prevent field values carrying over
      form.setValue('instagram', '');
      form.setValue('facebook', '');
      form.setValue('tiktok', '');
      // Keep password as is since we generate it
    }
  };

  const handleBack = () => {
    if (currentStep === 'contact') setCurrentStep('personal');
    else if (currentStep === 'social') setCurrentStep('contact');
  };

  const renderFormFields = () => {
    switch (currentStep) {
      case 'personal':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome*</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sobrenome</FormLabel>
                    <FormControl>
                      <Input placeholder="Sobrenome" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="cpf"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CPF*</FormLabel>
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
          </>
        );
      case 'contact':
        return (
          <>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email*</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="email@exemplo.com" {...field} />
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
          </>
        );
      case 'social':
        return (
          <>
            <div className="space-y-4">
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
            </div>
            <Separator className="my-4" />
            <div className="space-y-4">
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
            </div>
          </>
        );
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <div className="relative after:absolute after:top-[9px] after:left-0 after:right-0 after:h-[2px] after:bg-muted">
            <div className="relative z-10 flex justify-between">
              {(['personal', 'contact', 'social'] as const).map((step, index) => (
                <div key={step} className="flex flex-col items-center">
                  <div 
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${
                      step === currentStep
                        ? 'bg-primary text-primary-foreground'
                        : index < ['personal', 'contact', 'social'].indexOf(currentStep)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {index < ['personal', 'contact', 'social'].indexOf(currentStep) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span className="text-xs mt-1 text-muted-foreground">
                    {STEPS[step].title}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-lg font-medium">{STEPS[currentStep].title}</h2>
            <p className="text-sm text-muted-foreground">{STEPS[currentStep].description}</p>
          </div>
        </div>

        <div className="space-y-4">
          {renderFormFields()}
        </div>

        <div className="flex justify-between pt-4 gap-4">
          {currentStep !== 'personal' && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
            >
              Voltar
            </Button>
          )}
          {currentStep === 'social' ? (
            <Button type="submit" className="ml-auto">Finalizar</Button>
          ) : (
            <Button 
              type="button" 
              onClick={handleNext} 
              className="ml-auto"
            >
              Próximo
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
};
