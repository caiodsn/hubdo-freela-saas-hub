
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatCPF } from '@/utils/maskUtils';
import { UseFormReturn } from 'react-hook-form';
import { ClientFormValues } from '../ClientRegistrationForm';

interface BusinessPersonalDataStepProps {
  form: UseFormReturn<ClientFormValues>;
}

export function BusinessPersonalDataStep({ form }: BusinessPersonalDataStepProps) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="first_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome *</FormLabel>
            <FormControl>
              <Input placeholder="Digite seu nome" {...field} />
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
              <Input placeholder="Digite seu sobrenome" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="partner_cpf"
        render={({ field: { onChange, ...rest } }) => (
          <FormItem>
            <FormLabel>CPF</FormLabel>
            <FormControl>
              <Input 
                placeholder="000.000.000-00" 
                onChange={(e) => {
                  const formattedValue = formatCPF(e.target.value);
                  onChange(formattedValue);
                }}
                {...rest}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
