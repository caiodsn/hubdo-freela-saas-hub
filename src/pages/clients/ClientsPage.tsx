
import React, { useState } from 'react';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { ClientFormDialog } from '@/components/clients/ClientFormDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';

export default function ClientsPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const { data: clients, isLoading, error, refetch } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    }
  });

  const handleSuccess = () => {
    refetch();
    setOpen(false);
    toast({
      title: "Cliente adicionado",
      description: "O cliente foi adicionado com sucesso",
    });
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (error) {
    console.error("Error loading clients:", error);
    toast({
      title: "Erro ao carregar clientes",
      description: "Não foi possível carregar seus clientes. Por favor, tente novamente.",
      variant: "destructive",
    });
  }

  const individualClients = clients?.filter(client => client.type === 'individual') || [];
  const businessClients = clients?.filter(client => client.type === 'business') || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Cliente
        </Button>
      </div>
      
      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="individual">Pessoa Física</TabsTrigger>
          <TabsTrigger value="business">Pessoa Jurídica</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <ClientsTable clients={clients || []} onRefresh={refetch} />
          )}
        </TabsContent>
        
        <TabsContent value="individual" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <ClientsTable clients={individualClients} onRefresh={refetch} />
          )}
        </TabsContent>
        
        <TabsContent value="business" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <ClientsTable clients={businessClients} onRefresh={refetch} />
          )}
        </TabsContent>
      </Tabs>

      <ClientFormDialog 
        open={open} 
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
