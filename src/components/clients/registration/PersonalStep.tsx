
import React from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatCPF } from '@/utils/maskUtils';

export const PersonalStep: React.FC = () => {
  const { register, setValue, watch } = useFormContext();
  
  // Watch CPF value to format it
  const cpfValue = watch('cpf');
  
  // Format CPF on change
  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatCPF(e.target.value);
    setValue('cpf', formattedValue);
  };
  
  return (
    <div className="space-y-4">
      <FormField
        name="first_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome <span className="text-red-500">*</span></FormLabel>
            <FormControl>
              <Input 
                placeholder="Digite o nome"
                {...field}
                {...register('first_name')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="last_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sobrenome</FormLabel>
            <FormControl>
              <Input 
                placeholder="Digite o sobrenome"
                {...field}
                {...register('last_name')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="cpf"
        render={({ field }) => (
          <FormItem>
            <FormLabel>CPF <span className="text-red-500">*</span></FormLabel>
            <FormControl>
              <Input 
                placeholder="000.000.000-00"
                value={cpfValue || ''}
                onChange={handleCPFChange}
                maxLength={14}
                {...register('cpf', { required: true })}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
