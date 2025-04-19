
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IndividualClientForm } from './IndividualClientForm';
import { BusinessClientForm } from './BusinessClientForm';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';

interface ClientFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClientFormDialog: React.FC<ClientFormDialogProps> = ({
  open,
  onClose,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<string>("individual");
  const isMobile = useMediaQuery("(max-width: 768px)");

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onClose}>
        <DrawerContent className="max-h-[90%]">
          <DrawerHeader>
            <DrawerTitle>Novo Cliente</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="individual">Pessoa Física</TabsTrigger>
                <TabsTrigger value="business">Pessoa Jurídica</TabsTrigger>
              </TabsList>
              <TabsContent value="individual">
                <IndividualClientForm onSuccess={onSuccess} />
              </TabsContent>
              <TabsContent value="business">
                <BusinessClientForm onSuccess={onSuccess} />
              </TabsContent>
            </Tabs>
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Novo Cliente</DialogTitle>
        </DialogHeader>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="individual">Pessoa Física</TabsTrigger>
            <TabsTrigger value="business">Pessoa Jurídica</TabsTrigger>
          </TabsList>
          <TabsContent value="individual">
            <IndividualClientForm onSuccess={onSuccess} />
          </TabsContent>
          <TabsContent value="business">
            <BusinessClientForm onSuccess={onSuccess} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
