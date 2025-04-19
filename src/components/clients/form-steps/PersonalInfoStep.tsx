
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

interface PersonalInfoStepProps {
  isCompany?: boolean;
}

export const PersonalInfoStep: React.FC<PersonalInfoStepProps> = ({ isCompany = false }) => {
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

  // Format CNPJ as the user types
  const formatCNPJ = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 14) {
      // Apply formatting
      let formattedValue = '';
      
      if (digits.length > 0) {
        formattedValue = digits.substring(0, 2);
      }
      if (digits.length > 2) {
        formattedValue += `.${digits.substring(2, 5)}`;
      }
      if (digits.length > 5) {
        formattedValue += `.${digits.substring(5, 8)}`;
      }
      if (digits.length > 8) {
        formattedValue += `/${digits.substring(8, 12)}`;
      }
      if (digits.length > 12) {
        formattedValue += `-${digits.substring(12, 14)}`;
      }
      
      return formattedValue;
    }
    
    return value;
  };

  return (
    <>
      {isCompany ? (
        // Company information fields
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Razão Social</FormLabel>
                  <FormControl>
                    <Input placeholder="Razão Social" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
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
            control={control}
            name="cnpj"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CNPJ*</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="00.000.000/0000-00" 
                    value={field.value}
                    onChange={(e) => {
                      const formattedValue = formatCNPJ(e.target.value);
                      setValue('cnpj', formattedValue);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      ) : (
        // Individual information fields
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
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
              control={control}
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
            control={control}
            name="cpf"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CPF*</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="000.000.000-00" 
                    value={field.value}
                    onChange={(e) => {
                      const formattedValue = formatCPF(e.target.value);
                      setValue('cpf', formattedValue);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </>
  );
};
