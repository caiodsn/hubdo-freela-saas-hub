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

interface BusinessClientFormProps {
  onSuccess: () => void;
}

// Define the Step type
type Step = 'company' | 'contact' | 'additional' | 'social';

// Define the STEPS object
const STEPS = {
  company: {
    title: 'Dados Empresariais',
    description: 'Preencha os dados básicos da empresa',
    fields: ['company_name', 'trading_name', 'cnpj'],
  },
  contact: {
    title: 'Contato',
    description: 'Informações de contato e endereço',
    fields: ['email', 'phone', 'address'],
  },
  additional: {
    title: 'Informações Adicionais',
    description: 'Dados de sócios e responsáveis',
    fields: ['partner_name', 'partner_cpf', 'decision_maker_name', 'website'],
  },
  social: {
    title: 'Redes e Acesso',
    description: 'Configure redes sociais e dados de login',
    fields: ['instagram', 'facebook', 'tiktok', 'password'],
  },
};

export const BusinessClientForm: React.FC<BusinessClientFormProps> = ({ onSuccess }) => {
  const [currentStep, setCurrentStep] = useState<Step>('company');
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      company_name: "",
      trading_name: "",
      email: "",
      phone: "",
      cnpj: "",
      address: "",
      partner_name: "",
      partner_cpf: "",
      decision_maker_name: "",
      website: "",
      instagram: "",
      facebook: "",
      tiktok: "",
      password: generatePassword(10),
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Only proceed with submission if we're on the final step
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
      console.log('Creating business client for user ID:', userId);
      
      const { error } = await supabase.from('clients').insert({
        user_id: userId,
        type: 'business',
        document_type: 'cnpj',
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
      });

      if (error) {
        console.error("Database error:", error);
        throw error;
      }
      
      console.log('Business client created successfully');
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

    if (currentStep === 'company') {
      setCurrentStep('contact');
      // Reset contact fields
      form.setValue('email', '');
      form.setValue('phone', '');
      form.setValue('address', '');
    } else if (currentStep === 'contact') {
      setCurrentStep('additional');
      // Reset additional fields
      form.setValue('partner_name', '');
      form.setValue('partner_cpf', '');
      form.setValue('decision_maker_name', '');
      form.setValue('website', '');
    } else if (currentStep === 'additional') {
      setCurrentStep('social');
      // Reset social fields
      form.setValue('instagram', '');
      form.setValue('facebook', '');
      form.setValue('tiktok', '');
      // Keep password as is since we generate it
    }
  };

  const handleBack = () => {
    if (currentStep === 'contact') setCurrentStep('company');
    else if (currentStep === 'additional') setCurrentStep('contact');
    else if (currentStep === 'social') setCurrentStep('additional');
  };
  
  const renderFormFields = () => {
    switch (currentStep) {
      case 'company':
        return (
          <>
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
          </>
        );
        
      case 'contact':
        return (
          <>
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
        
      case 'additional':
        return (
          <>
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
      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <div className="relative after:absolute after:top-[9px] after:left-0 after:right-0 after:h-[2px] after:bg-muted">
            <div className="relative z-10 flex justify-between">
              {(['company', 'contact', 'additional', 'social'] as const).map((step, index) => (
                <div key={step} className="flex flex-col items-center">
                  <div 
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${
                      step === currentStep
                        ? 'bg-primary text-primary-foreground'
                        : index < ['company', 'contact', 'additional', 'social'].indexOf(currentStep)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {index < ['company', 'contact', 'additional', 'social'].indexOf(currentStep) ? (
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
          {currentStep !== 'company' && (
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
