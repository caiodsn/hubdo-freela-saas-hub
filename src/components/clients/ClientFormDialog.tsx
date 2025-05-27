
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Building } from "lucide-react";
import { ClientFormSteps } from './form-steps/ClientFormSteps';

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
  // Flag to prevent closing dialog until submission is completed
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form state when opening the dialog
  useEffect(() => {
    if (open) {
      setStep('type');
      setClientType('individual');
      setIsSubmitting(false);
    }
  }, [open]);

  // Handle close attempts - prevent closing if submitting or if on form step
  const handleCloseAttempt = () => {
    if (isSubmitting) {
      // Don't allow closing if submitting
      return false;
    }

    // If on the form step, we need to prevent accidental closing
    if (step === 'form') {
      // Only allow closing via the back button within the form
      return false;
    }

    // Only allow closing when on the initial type selection step
    onClose();
    return true;
  };

  const renderTypeSelection = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight mb-6">Selecione o tipo de cliente</h2>
      <RadioGroup
        value={clientType}
        onValueChange={(value: 'individual' | 'business') => setClientType(value)}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div>
          <RadioGroupItem
            value="individual"
            id={isMobile ? "individual" : "individual-desktop"}
            className="peer sr-only"
          />
          <Label
            htmlFor={isMobile ? "individual" : "individual-desktop"}
            className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-6 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all"
          >
            <User className="mb-4 h-8 w-8" />
            <div className="space-y-2 text-center">
              <p className="text-lg font-medium">Pessoa Física</p>
              <p className="text-sm text-muted-foreground">Cadastre um cliente pessoa física</p>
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
            className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-6 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all"
          >
            <Building className="mb-4 h-8 w-8" />
            <div className="space-y-2 text-center">
              <p className="text-lg font-medium">Pessoa Jurídica</p>
              <p className="text-sm text-muted-foreground">Cadastre um cliente pessoa jurídica</p>
            </div>
          </Label>
        </div>
      </RadioGroup>
      <div className="flex justify-end pt-6">
        <Button 
          onClick={() => setStep('form')}
          className="w-full md:w-auto"
        >
          Avançar
        </Button>
      </div>
    </div>
  );

  const handleSubmissionStart = () => {
    setIsSubmitting(true);
  };

  const handleSubmissionComplete = () => {
    setIsSubmitting(false);
    onSuccess();
  };

  const handleBackToTypeSelection = () => {
    setStep('type');
  };

  const Content = () => (
    <>
      {step === 'type' ? (
        renderTypeSelection()
      ) : (
        <ClientFormSteps 
          clientType={clientType}
          onSuccess={handleSubmissionComplete}
          onBack={handleBackToTypeSelection}
          onSubmissionStart={handleSubmissionStart}
        />
      )}
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleCloseAttempt}>
        <DrawerContent className="px-4 pt-12 pb-6">
          <DrawerHeader className="pb-6">
            <DrawerTitle className="text-xl">Novo Cliente</DrawerTitle>
          </DrawerHeader>
          <Content />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleCloseAttempt}>
      <DialogContent className="sm:max-w-[600px] pt-12 p-6">
        <DialogHeader className="pb-6">
          <DialogTitle className="text-xl">Novo Cliente</DialogTitle>
        </DialogHeader>
        <Content />
      </DialogContent>
    </Dialog>
  );
};
