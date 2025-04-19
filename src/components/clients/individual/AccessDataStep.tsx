
import React, { useState } from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { UseFormReturn } from 'react-hook-form';
import { ClientFormValues } from '../ClientRegistrationForm';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { generatePassword } from '@/utils/passwordUtils';

interface AccessDataStepProps {
  form: UseFormReturn<ClientFormValues>;
}

export function AccessDataStep({ form }: AccessDataStepProps) {
  const [showPassword, setShowPassword] = useState(false);
  
  const handleGeneratePassword = () => {
    const password = generatePassword(12);
    form.setValue('password', password);
  };
  
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Senha</FormLabel>
            <div className="flex space-x-2">
              <FormControl>
                <div className="relative w-full">
                  <Input 
                    type={showPassword ? "text" : "password"}
                    placeholder="Digite sua senha" 
                    {...field} 
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
              </FormControl>
              <Button 
                type="button" 
                variant="outline" 
                className="shrink-0"
                onClick={handleGeneratePassword}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Gerar
              </Button>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
