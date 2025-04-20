
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ContractTemplate } from '@/types/contracts';
import { AlertTriangle } from 'lucide-react';

interface DeleteContractTemplateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  template: ContractTemplate;
}

export function DeleteContractTemplateDialog({ 
  open, 
  onClose, 
  onSuccess, 
  template 
}: DeleteContractTemplateDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (template.is_system) {
      toast({
        title: 'Operação não permitida',
        description: 'Modelos do sistema não podem ser excluídos.',
        variant: 'destructive',
      });
      onClose();
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('contract_templates')
        .delete()
        .eq('id', template.id);

      if (error) throw error;

      toast({
        title: 'Modelo excluído',
        description: 'O modelo de contrato foi excluído com sucesso.',
      });
      
      onClose();
      onSuccess();
    } catch (error) {
      console.error('Erro ao excluir modelo de contrato:', error);
      toast({
        title: 'Erro ao excluir modelo',
        description: 'Não foi possível excluir o modelo de contrato.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!template) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Excluir Modelo de Contrato</DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. Deseja realmente excluir este modelo de contrato?
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex items-center space-x-3 bg-amber-50 p-3 rounded-md text-amber-800">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          <div>
            <p className="font-medium">Este modelo será excluído permanentemente:</p>
            <p className="text-sm">{template.title}</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button 
            type="button" 
            variant="destructive" 
            onClick={handleDelete} 
            disabled={isLoading || template.is_system}
          >
            {isLoading ? 'Excluindo...' : 'Excluir Modelo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
