
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!contract?.id) {
      toast({
        title: "Erro",
        description: "Não foi possível identificar o contrato a ser excluído",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsDeleting(true);
      
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', contract.id);

      if (error) throw error;
      
      toast({
        title: "Contrato excluído",
        description: "O contrato foi excluído com sucesso",
      });
      
      onOpenChange(false);
      
      // Force a page refresh to update the contracts list
      window.location.href = "/contracts";
      
    } catch (error) {
      console.error("Error deleting contract:", error);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o contrato",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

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
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? "Excluindo..." : "Excluir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
