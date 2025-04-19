
import React, { useState } from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatPhone } from '@/utils/maskUtils';
import { UseFormReturn } from 'react-hook-form';
import { ClientFormValues } from '../ClientRegistrationForm';
import { getEmailDomainSuggestions } from '@/utils/maskUtils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface ContactDataStepProps {
  form: UseFormReturn<ClientFormValues>;
}

export function ContactDataStep({ form }: ContactDataStepProps) {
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
    </div>
  );
}
