
import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatPhone, getEmailDomainSuggestions } from '@/utils/maskUtils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export const ContactStep: React.FC = () => {
  const { register, setValue, watch } = useFormContext();
  
  // Watch phone value to format it
  const phoneValue = watch('phone');
  
  // Email domain suggestions
  const [domainSuggestions, setDomainSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Format phone on change
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatPhone(e.target.value);
    setValue('phone', formattedValue);
  };
  
  // Handle email change to show domain suggestions
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const emailValue = e.target.value;
    setValue('email', emailValue);
    
    // Check if we should show suggestions
    const atIndex = emailValue.indexOf('@');
    if (atIndex > 0 && atIndex === emailValue.length - 1) {
      // Show suggestions when user types @
      setDomainSuggestions(getEmailDomainSuggestions());
      setShowSuggestions(true);
    } else if (atIndex > 0 && atIndex < emailValue.length - 1) {
      // Filter suggestions based on what user is typing after @
      const domainPart = emailValue.substring(atIndex + 1).toLowerCase();
      const filteredSuggestions = getEmailDomainSuggestions().filter(
        domain => domain.startsWith(domainPart)
      );
      setDomainSuggestions(filteredSuggestions);
      setShowSuggestions(filteredSuggestions.length > 0);
    } else {
      // Hide suggestions
      setShowSuggestions(false);
    }
  };
  
  // Complete email with selected domain
  const selectDomain = (domain: string) => {
    const emailValue = watch('email');
    const atIndex = emailValue.indexOf('@');
    if (atIndex > 0) {
      const username = emailValue.substring(0, atIndex);
      setValue('email', `${username}@${domain}`);
    }
    setShowSuggestions(false);
  };
  
  return (
    <div className="space-y-4">
      <Popover open={showSuggestions} onOpenChange={setShowSuggestions}>
        <FormField
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email <span className="text-red-500">*</span></FormLabel>
              <PopoverTrigger asChild>
                <FormControl>
                  <Input 
                    placeholder="exemplo@gmail.com"
                    {...field}
                    onChange={handleEmailChange}
                    autoComplete="off"
                  />
                </FormControl>
              </PopoverTrigger>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <PopoverContent className="w-full p-0" align="start">
          <div className="py-2">
            {domainSuggestions.map((domain) => (
              <div 
                key={domain} 
                className="px-3 py-2 text-sm cursor-pointer hover:bg-muted"
                onClick={() => selectDomain(domain)}
              >
                {domain}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      
      <FormField
        name="phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Telefone</FormLabel>
            <FormControl>
              <Input 
                placeholder="+55 (00) 00000-0000"
                value={phoneValue || ''}
                onChange={handlePhoneChange}
                {...register('phone')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="website"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Site</FormLabel>
            <FormControl>
              <Input 
                placeholder="www.exemplo.com"
                {...field}
                {...register('website')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
