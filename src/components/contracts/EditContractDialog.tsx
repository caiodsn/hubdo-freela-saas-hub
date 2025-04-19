
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Contract } from '@/types/contracts';

interface EditContractDialogProps {
  contract: Contract;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditContractDialog({ contract, open, onClose, onSuccess }: EditContractDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Editar Contrato</DialogTitle>
        </DialogHeader>
        
        <div>
          <p className="text-center py-8">Funcionalidade de edição será implementada em breve.</p>
        </div>
        
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose} className="mr-2">
            Cancelar
          </Button>
          <Button onClick={onClose}>
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
