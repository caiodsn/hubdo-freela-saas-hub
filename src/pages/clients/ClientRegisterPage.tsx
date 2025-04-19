
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { ClientTypeSelector } from '@/components/clients/ClientTypeSelector';
import { ClientRegistrationDialog } from '@/components/clients/ClientRegistrationDialog';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export default function ClientRegisterPage() {
  const [selectedType, setSelectedType] = useState<'individual' | 'business' | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSuccess = () => {
    toast({
      title: "Cliente cadastrado com sucesso",
      description: "O cliente foi adicionado à sua lista.",
      duration: 5000,
    });
    navigate('/clients');
  };
  
  const handleTypeSelect = (type: 'individual' | 'business') => {
    setSelectedType(type);
    setDialogOpen(true);
  };
  
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Cadastro de Cliente</h1>
      </div>
      
      <Card className="border rounded-lg shadow-sm p-6">
        <ClientTypeSelector onSelect={handleTypeSelect} />
      </Card>
      
      <ClientRegistrationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        clientType={selectedType}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
