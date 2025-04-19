
import React from 'react';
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

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', client.id);

      if (error) throw error;
      
      toast({
        title: "Cliente excluído",
        description: "O cliente foi excluído com sucesso",
        duration: 3000, // Add explicit duration
      });
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error deleting client:", error);
      toast({
        title: "Erro ao excluir cliente",
        description: "Não foi possível excluir o cliente. Por favor, tente novamente.",
        variant: "destructive",
        duration: 3000, // Add explicit duration
      });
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
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
