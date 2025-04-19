
import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ContractTemplateSelector } from './ContractTemplateSelector';
import { ContractFormManager } from './ContractFormManager';
import { ContractTemplate } from '@/types/contracts';

interface NewContractDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function NewContractDialog({ open, onClose, onSuccess }: NewContractDialogProps) {
  const [contractType, setContractType] = useState<'custom' | 'template'>('custom');
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const handleTemplateSelect = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setIsFormVisible(true);
  };

  const handleCustomClick = () => {
    setContractType('custom');
    setSelectedTemplate(null);
    setIsFormVisible(true);
  };

  const handleTemplateClick = () => {
    setContractType('template');
    setSelectedTemplate(null);
    setIsFormVisible(false);
  };

  const handleBackToSelection = () => {
    setIsFormVisible(false);
  };

  // Reset all states when dialog closes
  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setContractType('custom');
      setSelectedTemplate(null);
      setIsFormVisible(false);
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        {!isFormVisible ? (
          <>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold mb-2">Criar novo Contrato</h2>
              <p className="text-muted-foreground">
                Escolha entre criar um contrato personalizado ou usar um modelo pronto.
              </p>
            </div>

            <Tabs defaultValue="custom" className="w-full" onValueChange={(value) => setContractType(value as 'custom' | 'template')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="custom" onClick={handleCustomClick}>Personalizado</TabsTrigger>
                <TabsTrigger value="template" onClick={handleTemplateClick}>Modelos Prontos</TabsTrigger>
              </TabsList>
              
              <TabsContent value="custom" className="py-6">
                <div className="text-center py-10">
                  <h3 className="text-lg font-medium mb-4">Contrato Personalizado</h3>
                  <p className="mb-6 text-muted-foreground">
                    Crie um contrato do zero com todas as cláusulas e termos personalizados.
                  </p>
                  <button
                    className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground h-10 px-4 py-2 text-sm font-medium"
                    onClick={handleCustomClick}
                  >
                    Criar Contrato Personalizado
                  </button>
                </div>
              </TabsContent>
              
              <TabsContent value="template" className="py-6">
                <ContractTemplateSelector onSelect={handleTemplateSelect} />
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <ContractFormManager
            contractType={contractType}
            template={selectedTemplate}
            onBack={handleBackToSelection}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
