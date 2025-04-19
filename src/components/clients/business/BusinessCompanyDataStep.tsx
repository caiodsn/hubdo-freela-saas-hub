
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatCNPJ } from '@/utils/maskUtils';
import { UseFormReturn } from 'react-hook-form';
import { ClientFormValues } from '../ClientRegistrationForm';

interface BusinessCompanyDataStepProps {
  form: UseFormReturn<ClientFormValues>;
}

export function BusinessCompanyDataStep({ form }: BusinessCompanyDataStepProps) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="company_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome Jurídico</FormLabel>
            <FormControl>
              <Input placeholder="Nome jurídico da empresa" {...field} />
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
            <FormLabel>Nome Fantasia</FormLabel>
            <FormControl>
              <Input placeholder="Nome fantasia da empresa" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="cnpj"
        render={({ field: { onChange, ...rest } }) => (
          <FormItem>
            <FormLabel>CNPJ</FormLabel>
            <FormControl>
              <Input 
                placeholder="00.000.000/0000-00" 
                onChange={(e) => {
                  const formattedValue = formatCNPJ(e.target.value);
                  onChange(formattedValue);
                }}
                {...rest}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        control={form.control}
        name="decision_maker_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tomador de decisão</FormLabel>
            <FormControl>
              <Input placeholder="Nome do tomador de decisão" {...field} />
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
            <FormLabel>Endereço da Empresa</FormLabel>
            <FormControl>
              <Input placeholder="Endereço completo" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
