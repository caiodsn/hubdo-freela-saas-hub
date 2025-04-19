
import React, { useState } from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatPhone } from '@/utils/maskUtils';
import { UseFormReturn } from 'react-hook-form';
import { ClientFormValues } from '../ClientRegistrationForm';
import { getEmailDomainSuggestions } from '@/utils/maskUtils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, Trash } from 'lucide-react';

interface BusinessContactDataStepProps {
  form: UseFormReturn<ClientFormValues>;
}

export function BusinessContactDataStep({ form }: BusinessContactDataStepProps) {
  const [emailInputValue, setEmailInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const emailDomainSuggestions = getEmailDomainSuggestions();
  
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmailInputValue(value);
    form.setValue('email', value);
    
    // Show domain suggestions when @ is typed
    if (value.includes('@') && value.split('@')[1] !== '') {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };
  
  const selectEmailSuggestion = (domain: string) => {
    const username = emailInputValue.split('@')[0];
    const newEmail = `${username}@${domain}`;
    setEmailInputValue(newEmail);
    form.setValue('email', newEmail);
    setShowSuggestions(false);
  };
  
  const filteredSuggestions = emailInputValue.includes('@') 
    ? emailDomainSuggestions.filter(domain => 
        domain.startsWith(emailInputValue.split('@')[1] || '')
      )
    : [];
  
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="phone"
        render={({ field: { onChange, ...rest } }) => (
          <FormItem>
            <FormLabel>Telefone</FormLabel>
            <FormControl>
              <Input 
                placeholder="+55 (00) 00000-0000" 
                onChange={(e) => {
                  const formattedValue = formatPhone(e.target.value);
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
        name="email"
        render={({ field: { value, onChange, ...rest } }) => (
          <FormItem>
            <FormLabel>Email *</FormLabel>
            <Popover open={showSuggestions && filteredSuggestions.length > 0}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Input 
                    type="email"
                    placeholder="nome@exemplo.com" 
                    value={emailInputValue}
                    onChange={handleEmailChange}
                    {...rest}
                  />
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-[300px]" align="start">
                <div className="overflow-hidden rounded-md">
                  {filteredSuggestions.map((domain) => (
                    <div
                      key={domain}
                      className="px-4 py-2 text-sm cursor-pointer hover:bg-muted"
                      onClick={() => selectEmailSuggestion(domain)}
                    >
                      {emailInputValue.split('@')[0]}@{domain}
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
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
              <Input placeholder="www.seusite.com" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <FormLabel>Redes Sociais</FormLabel>
          <Button 
            type="button" 
            variant="outline" 
            size="sm"
            onClick={() => {
              const currentSocial = form.watch('socialMedia') || {};
              form.setValue('socialMedia', { 
                ...currentSocial, 
                [`rede_${Object.keys(currentSocial).length + 1}`]: '' 
              });
            }}
          >
            <Plus className="h-4 w-4 mr-1" />
            Adicionar
          </Button>
        </div>
        
        {/* Render social media inputs dynamically */}
        {Object.keys(form.watch('socialMedia') || {}).map((key) => (
          <div key={key} className="flex gap-2 items-center">
            <Input 
              placeholder="Nome da rede (ex: Instagram)" 
              value={key.replace('rede_', '')}
              onChange={(e) => {
                const currentValue = form.watch('socialMedia')[key];
                const newKey = `rede_${e.target.value}`;
                const updatedSocial = { ...form.watch('socialMedia') };
                delete updatedSocial[key];
                updatedSocial[newKey] = currentValue;
                form.setValue('socialMedia', updatedSocial);
              }}
              className="w-1/3"
            />
            <Input 
              placeholder="Seu perfil (ex: @seuperfil)" 
              value={form.watch('socialMedia')[key] || ''}
              onChange={(e) => {
                const updatedSocial = { ...form.watch('socialMedia') };
                updatedSocial[key] = e.target.value;
                form.setValue('socialMedia', updatedSocial);
              }}
              className="flex-1"
            />
            <Button 
              type="button" 
              variant="ghost" 
              size="icon"
              className="h-9 w-9"
              onClick={() => {
                const updatedSocial = { ...form.watch('socialMedia') };
                delete updatedSocial[key];
                form.setValue('socialMedia', updatedSocial);
              }}
            >
              <Trash className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
