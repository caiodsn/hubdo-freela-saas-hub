
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DeleteContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract: any;
}

export function DeleteContractDialog({ 
  open, 
  onOpenChange, 
  contract 
}: DeleteContractDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir Contrato</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja excluir este contrato?
            Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
