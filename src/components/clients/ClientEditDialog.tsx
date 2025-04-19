
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from '@/hooks/use-media-query';
import { Client } from '@/types/clients';
import { IndividualClientEditForm } from './IndividualClientEditForm';
import { BusinessClientEditForm } from './BusinessClientEditForm';
import { Badge } from '@/components/ui/badge';

interface ClientEditDialogProps {
  client: Client;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClientEditDialog: React.FC<ClientEditDialogProps> = ({
  client,
  open,
  onClose,
  onSuccess
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onClose}>
        <DrawerContent className="max-h-[90%]">
          <DrawerHeader className="border-b pb-4">
            <DrawerTitle className="flex flex-col space-y-1 items-start">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold">Editar Cliente</span>
                <Badge variant={client.type === 'individual' ? "secondary" : "outline"} className="font-normal">
                  {client.type === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
                </Badge>
              </div>
              <span className="text-sm font-normal text-muted-foreground">
                {client.type === 'individual' 
                  ? `${client.first_name} ${client.last_name || ''}` 
                  : client.trading_name}
              </span>
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-4 py-6 overflow-y-auto">
            {client.type === 'individual' ? (
              <IndividualClientEditForm client={client} onSuccess={onSuccess} />
            ) : (
              <BusinessClientEditForm client={client} onSuccess={onSuccess} />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b pb-4 mb-4">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center space-x-2">
              <DialogTitle className="text-xl font-bold">Editar Cliente</DialogTitle>
              <Badge variant={client.type === 'individual' ? "secondary" : "outline"} className="font-normal">
                {client.type === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              </Badge>
            </div>
            <span className="text-sm font-normal text-muted-foreground">
              {client.type === 'individual' 
                ? `${client.first_name} ${client.last_name || ''}` 
                : client.trading_name}
            </span>
          </div>
        </DialogHeader>
        {client.type === 'individual' ? (
          <IndividualClientEditForm client={client} onSuccess={onSuccess} />
        ) : (
          <BusinessClientEditForm client={client} onSuccess={onSuccess} />
        )}
      </DialogContent>
    </Dialog>
  );
};
