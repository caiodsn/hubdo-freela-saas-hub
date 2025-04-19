
import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

// Common email domains for suggestions
const EMAIL_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
  'protonmail.com',
  'uol.com.br',
  'bol.com.br',
  'terra.com.br',
  'globo.com'
];

export const ContactInfoStep: React.FC = () => {
  const { control, setValue } = useFormContext();
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Handle email domain suggestions
  const handleEmailInput = (value: string) => {
    const atIndex = value.indexOf('@');
    if (atIndex !== -1 && atIndex < value.length - 1) {
      const prefix = value.substring(0, atIndex + 1);
      const partial = value.substring(atIndex + 1).toLowerCase();
      
      if (partial) {
        const matches = EMAIL_DOMAINS.filter(domain => 
          domain.startsWith(partial)
        ).map(domain => `${prefix}${domain}`);
        
        setEmailSuggestions(matches.slice(0, 5));
        setShowSuggestions(matches.length > 0);
      } else {
        setEmailSuggestions(EMAIL_DOMAINS.map(domain => `${prefix}${domain}`).slice(0, 5));
        setShowSuggestions(true);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const selectEmailSuggestion = (suggestion: string) => {
    setValue('email', suggestion);
    setShowSuggestions(false);
  };

  // Format phone number as the user types
  const formatPhone = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 13) { // Allow for country code (2) + area code (2) + phone number (9)
      // Apply formatting
      let formattedValue = '';
      
      // Add +55 if there's any input
      if (digits.length > 0) {
        formattedValue = '+55 ';
      }
      
      // Add area code in parentheses
      if (digits.length > 2) {
        formattedValue += `(${digits.substring(2, 4)}`;
      }
      
      // Close parentheses and add first part of number
      if (digits.length > 4) {
        formattedValue += `) ${digits.substring(4, 9)}`;
      }
      
      // Add hyphen and second part of number
      if (digits.length > 9) {
        formattedValue += `-${digits.substring(9, 13)}`;
      }
      
      return formattedValue;
    }
    
    return value;
  };

  return (
    <>
      <FormField
        control={control}
        name="email"
        render={({ field }) => (
          <FormItem className="relative">
            <FormLabel>Email*</FormLabel>
            <FormControl>
              <Input 
                type="email" 
                placeholder="email@exemplo.com" 
                {...field} 
                onChange={(e) => {
                  field.onChange(e);
                  handleEmailInput(e.target.value);
                }}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                onFocus={(e) => {
                  if (e.target.value.includes('@')) {
                    handleEmailInput(e.target.value);
                  }
                }}
              />
            </FormControl>
            {showSuggestions && emailSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
                <ul className="py-1">
                  {emailSuggestions.map((suggestion, index) => (
                    <li
                      key={index}
                      className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => selectEmailSuggestion(suggestion)}
                    >
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Telefone/WhatsApp</FormLabel>
            <FormControl>
              <Input 
                placeholder="+55 (00) 00000-0000" 
                value={field.value}
                onChange={(e) => {
                  const formattedValue = formatPhone(e.target.value);
                  setValue('phone', formattedValue);
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Endereço</FormLabel>
            <FormControl>
              <Input placeholder="Endereço completo" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};
