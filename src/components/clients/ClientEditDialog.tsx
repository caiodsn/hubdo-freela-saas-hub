
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from '@/hooks/use-media-query';
import { Client } from '@/types/clients';
import { IndividualClientEditForm } from './IndividualClientEditForm';
import { BusinessClientEditForm } from './BusinessClientEditForm';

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
          <DrawerHeader>
            <DrawerTitle>Editar Cliente</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-4 overflow-y-auto">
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
        <DialogHeader>
          <DialogTitle>Editar Cliente</DialogTitle>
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
