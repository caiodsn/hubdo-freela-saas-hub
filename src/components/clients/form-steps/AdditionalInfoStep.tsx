
import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export const AdditionalInfoStep: React.FC = () => {
  const { control, setValue } = useFormContext();

  // Format CPF as the user types
  const formatCPF = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 11) {
      // Apply formatting
      let formattedValue = '';
      
      if (digits.length > 0) {
        formattedValue = digits.substring(0, 3);
      }
      if (digits.length > 3) {
        formattedValue += `.${digits.substring(3, 6)}`;
      }
      if (digits.length > 6) {
        formattedValue += `.${digits.substring(6, 9)}`;
      }
      if (digits.length > 9) {
        formattedValue += `-${digits.substring(9, 11)}`;
      }
      
      return formattedValue;
    }
    
    return value;
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={control}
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
          control={control}
          name="partner_cpf"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CPF do Sócio</FormLabel>
              <FormControl>
                <Input 
                  placeholder="000.000.000-00" 
                  value={field.value}
                  onChange={(e) => {
                    const formattedValue = formatCPF(e.target.value);
                    setValue('partner_cpf', formattedValue);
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
          control={control}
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
          control={control}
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
};
