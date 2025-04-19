
/**
 * Utility functions for formatting masks
 */

/**
 * Format a phone number with international code
 * @param value The phone number to format
 * @returns Formatted phone number
 */
export function formatPhone(value: string): string {
  if (!value) return '';
  
  // Remove all non-numeric characters
  const numbers = value.replace(/\D/g, '');
  
  // Format according to length
  if (numbers.length <= 2) {
    return `+${numbers}`;
  } else if (numbers.length <= 4) {
    return `+${numbers.slice(0, 2)} (${numbers.slice(2)})`;
  } else if (numbers.length <= 9) {
    return `+${numbers.slice(0, 2)} (${numbers.slice(2, 4)}) ${numbers.slice(4)}`;
  } else {
    return `+${numbers.slice(0, 2)} (${numbers.slice(2, 4)}) ${numbers.slice(4, 9)}-${numbers.slice(9, 13)}`;
  }
}

/**
 * Format a CPF number
 * @param value The CPF number to format
 * @returns Formatted CPF
 */
export function formatCPF(value: string): string {
  if (!value) return '';
  
  // Remove all non-numeric characters
  const numbers = value.replace(/\D/g, '');
  
  // Format according to CPF pattern: XXX.XXX.XXX-XX
  if (numbers.length <= 3) {
    return numbers;
  } else if (numbers.length <= 6) {
    return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
  } else if (numbers.length <= 9) {
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
  } else {
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  }
}

/**
 * Format a CNPJ number
 * @param value The CNPJ number to format
 * @returns Formatted CNPJ
 */
export function formatCNPJ(value: string): string {
  if (!value) return '';
  
  // Remove all non-numeric characters
  const numbers = value.replace(/\D/g, '');
  
  // Format according to CNPJ pattern: XX.XXX.XXX/XXXX-XX
  if (numbers.length <= 2) {
    return numbers;
  } else if (numbers.length <= 5) {
    return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
  } else if (numbers.length <= 8) {
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
  } else if (numbers.length <= 12) {
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
  } else {
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`;
  }
}

/**
 * Normalize a phone number for storage
 * @param value The formatted phone number
 * @returns Normalized phone number (digits only)
 */
export function normalizePhone(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Normalize a CPF for storage
 * @param value The formatted CPF
 * @returns Normalized CPF (digits only)
 */
export function normalizeCPF(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Normalize a CNPJ for storage
 * @param value The formatted CNPJ
 * @returns Normalized CNPJ (digits only)
 */
export function normalizeCNPJ(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Get common email domains for suggestions
 * @returns Array of common email domains
 */
export function getEmailDomainSuggestions(): string[] {
  return [
    'gmail.com',
    'outlook.com',
    'hotmail.com',
    'yahoo.com',
    'icloud.com',
    'protonmail.com',
    'uol.com.br',
    'bol.com.br',
    'terra.com.br'
  ];
}
