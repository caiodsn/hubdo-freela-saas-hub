
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Building } from "lucide-react";
import { ClientFormManager } from './ClientFormManager';

interface ClientFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClientFormDialog: React.FC<ClientFormDialogProps> = ({
  open,
  onClose,
  onSuccess
}) => {
  const [step, setStep] = useState<'type' | 'form'>('type');
  const [clientType, setClientType] = useState<'individual' | 'business'>('individual');
  const isMobile = useMediaQuery("(max-width: 768px)");

  // Reset the form state when the dialog is opened
  useEffect(() => {
    if (open) {
      setStep('type');
      setClientType('individual');
    }
  }, [open]);

  const handleTypeSelect = () => {
    setStep('form');
  };

  const handleBack = () => {
    setStep('type');
  };

  const renderTypeSelection = () => (
    <div className="space-y-6">
      <RadioGroup
        value={clientType}
        onValueChange={(value: 'individual' | 'business') => setClientType(value)}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div>
          <RadioGroupItem
            value="individual"
            id={isMobile ? "individual" : "individual-desktop"}
            className="peer sr-only"
          />
          <Label
            htmlFor={isMobile ? "individual" : "individual-desktop"}
            className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
          >
            <User className="mb-3 h-6 w-6" />
            <div className="space-y-1 text-center">
              <p className="text-sm font-medium leading-none">Pessoa Física</p>
            </div>
          </Label>
        </div>

        <div>
          <RadioGroupItem
            value="business"
            id={isMobile ? "business" : "business-desktop"}
            className="peer sr-only"
          />
          <Label
            htmlFor={isMobile ? "business" : "business-desktop"}
            className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
          >
            <Building className="mb-3 h-6 w-6" />
            <div className="space-y-1 text-center">
              <p className="text-sm font-medium leading-none">Pessoa Jurídica</p>
            </div>
          </Label>
        </div>
      </RadioGroup>
      <div className="flex justify-end">
        <Button onClick={handleTypeSelect}>Continuar</Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onClose}>
        <DrawerContent className="max-h-[90%]">
          <DrawerHeader>
            <DrawerTitle className="text-xl font-bold mb-2">Novo Cliente</DrawerTitle>
            <p className="text-muted-foreground text-sm">Selecione o tipo de cliente que deseja cadastrar</p>
          </DrawerHeader>
          <div className="px-4 pb-8 overflow-y-auto">
            {step === 'type' ? (
              renderTypeSelection()
            ) : (
              <ClientFormManager 
                clientType={clientType} 
                onSuccess={onSuccess} 
                onBack={handleBack} 
              />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Novo Cliente</DialogTitle>
          <p className="text-muted-foreground text-sm">Selecione o tipo de cliente que deseja cadastrar</p>
        </DialogHeader>
        
        {step === 'type' ? (
          renderTypeSelection()
        ) : (
          <ClientFormManager 
            clientType={clientType} 
            onSuccess={onSuccess} 
            onBack={handleBack} 
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
