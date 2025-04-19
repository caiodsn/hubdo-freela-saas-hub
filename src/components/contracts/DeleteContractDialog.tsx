
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Contract } from '@/types/contracts';

interface DeleteContractDialogProps {
  contract: Contract;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteContractDialog({ contract, open, onClose, onSuccess }: DeleteContractDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', contract.id);
      
      if (error) throw error;
      
      toast({
        title: 'Contrato excluído',
        description: 'O contrato foi excluído com sucesso.',
      });
      
      onSuccess();
    } catch (error) {
      console.error('Erro ao excluir contrato:', error);
      toast({
        title: 'Erro ao excluir',
        description: 'Não foi possível excluir o contrato. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Excluir Contrato</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p>
            Tem certeza que deseja excluir o contrato <strong>{contract.title}</strong>?
            Esta ação não pode ser desfeita.
          </p>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleDelete} 
            disabled={isDeleting}
          >
            {isDeleting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
