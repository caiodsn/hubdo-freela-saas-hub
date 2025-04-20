
import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { Client } from '@/types/clients';

interface ClientDeleteDialogProps {
  client: Client;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClientDeleteDialog: React.FC<ClientDeleteDialogProps> = ({
  client,
  open,
  onClose,
  onSuccess
}) => {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      
      // Primeiro verificamos se existem contratos associados a este cliente
      const { data: contracts, error: contractsError } = await supabase
        .from('contracts')
        .select('id')
        .eq('client_id', client.id);
        
      if (contractsError) throw contractsError;
      
      // Se houver contratos associados, atualizamos a mensagem de erro
      if (contracts && contracts.length > 0) {
        toast({
          title: "Não é possível excluir cliente",
          description: "Este cliente possui contratos associados. Exclua os contratos primeiro.",
          variant: "destructive",
          duration: 5000,
        });
        return;
      }
      
      // Se não houver contratos, procedemos com a exclusão
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', client.id);

      if (error) throw error;
      
      toast({
        title: "Cliente excluído",
        description: "O cliente foi excluído com sucesso",
        duration: 3000,
      });
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error deleting client:", error);
      toast({
        title: "Erro ao excluir cliente",
        description: "Não foi possível excluir o cliente. Por favor, tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação não pode ser desfeita. Isso excluirá permanentemente o cliente{' '}
            <strong>
              {client.type === 'individual' 
                ? `${client.first_name} ${client.last_name || ''}` 
                : client.trading_name}
            </strong>{' '}
            e todos os seus dados.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleDelete} 
            className="bg-red-600 hover:bg-red-700"
            disabled={isDeleting}
          >
            {isDeleting ? "Excluindo..." : "Excluir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
