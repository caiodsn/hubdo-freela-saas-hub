
import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { generatePassword } from '@/utils/passwordUtils';

export const PasswordStep: React.FC = () => {
  const { register, setValue, watch } = useFormContext();
  const [showPassword, setShowPassword] = useState(false);
  
  const password = watch('password');
  
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const handleGeneratePassword = () => {
    const newPassword = generatePassword(10);
    setValue('password', newPassword);
  };
  
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <FormField
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha <span className="text-red-500">*</span></FormLabel>
              <div className="flex space-x-2">
                <FormControl>
                  <div className="relative flex-grow">
                    <Input 
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Digite a senha"
                      {...field}
                      {...register('password')}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 -translate-y-1/2"
                      onClick={togglePasswordVisibility}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </Button>
                  </div>
                </FormControl>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleGeneratePassword}
                  className="flex items-center gap-1"
                >
                  <RefreshCw size={16} /> Gerar
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      
      {password && (
        <div className="rounded-md bg-muted p-4">
          <div className="text-sm font-medium mb-2">Complexidade da senha</div>
          <div className="space-y-1">
            <div className="text-xs flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span>Pelo menos 8 caracteres</span>
            </div>
            <div className="text-xs flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${/[A-Z]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span>Pelo menos uma letra maiúscula</span>
            </div>
            <div className="text-xs flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${/[0-9]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span>Pelo menos um número</span>
            </div>
            <div className="text-xs flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${/[^A-Za-z0-9]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span>Pelo menos um caractere especial</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
