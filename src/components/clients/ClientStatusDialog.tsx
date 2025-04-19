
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
import { Client } from '@/types/clients';

interface ClientStatusDialogProps {
  client: Client;
  open: boolean;
  onClose: () => void;
  onChangeStatus: (client: Client, status: string) => void;
}

export const ClientStatusDialog: React.FC<ClientStatusDialogProps> = ({
  client,
  open,
  onClose,
  onChangeStatus
}) => {
  const isActive = client.status === 'active';
  const newStatus = isActive ? 'inactive' : 'active';
  
  const handleConfirm = () => {
    onChangeStatus(client, newStatus);
  };

  const clientName = client.type === 'individual' 
    ? `${client.first_name} ${client.last_name || ''}` 
    : client.trading_name;

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isActive ? 'Pausar' : 'Ativar'} cliente?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isActive 
              ? `Isso pausará o cliente ${clientName}. O cliente não será excluído, mas aparecerá como pausado no sistema.`
              : `Isso reativará o cliente ${clientName}.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            {isActive ? 'Pausar' : 'Ativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
