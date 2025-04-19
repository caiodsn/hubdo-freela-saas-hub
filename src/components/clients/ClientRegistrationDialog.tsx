
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ClientRegistrationForm } from './ClientRegistrationForm';

interface ClientRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientType: 'individual' | 'business' | null;
  onSuccess: () => void;
}

export function ClientRegistrationDialog({
  open,
  onOpenChange,
  clientType,
  onSuccess
}: ClientRegistrationDialogProps) {
  const handleClose = () => {
    onOpenChange(false);
  };
  
  // If no client type is selected, don't render the form
  if (!clientType) return null;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {clientType === 'individual' 
              ? 'Cadastro de Pessoa Física' 
              : 'Cadastro de Pessoa Jurídica'}
          </DialogTitle>
        </DialogHeader>
        
        <ClientRegistrationForm 
          clientType={clientType}
          onClose={handleClose}
          onSuccess={() => {
            onSuccess();
            handleClose();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
