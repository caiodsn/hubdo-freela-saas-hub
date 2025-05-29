
import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { generatePassword } from '@/utils/passwordUtils';

export const AccessInfoStep: React.FC = () => {
  const { control, setValue, formState: { errors } } = useFormContext();

  const handleGeneratePassword = () => {
    setValue("password", generatePassword(10), { shouldValidate: true });
  };

  return (
    <>
      <div className="space-y-4">
        <h3 className="text-md font-medium">Dados de Login</h3>
        <FormField
          control={control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha*</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input {...field} type="text" placeholder="Senha obrigatória" />
                </FormControl>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGeneratePassword}
                >
                  Gerar
                </Button>
              </div>
              {errors.password ? (
                <FormMessage />
              ) : (
                <FormDescription>
                  Senha para acesso do cliente ao sistema. Mínimo de 6 caracteres.
                </FormDescription>
              )}
            </FormItem>
          )}
        />
      </div>
    </>
  );
};
