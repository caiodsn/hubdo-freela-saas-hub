
import React, { useState } from 'react';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { ClientFormDialog } from '@/components/clients/ClientFormDialog';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { createExampleUsers, createExampleAuthUsers } from '@/seedData';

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

  const handleCreateExamples = async () => {
    const result = await createExampleUsers();
    if (result.success) {
      toast({
        title: "Clientes exemplo criados",
        description: "Os clientes exemplo foram criados com sucesso!",
      });
      refetch();
    } else {
      toast({
        title: "Erro ao criar clientes",
        description: "Não foi possível criar os clientes exemplo.",
        variant: "destructive",
      });
    }
  };

  const handleCreateAuthUsers = async () => {
    const result = await createExampleAuthUsers();
    if (result.success) {
      toast({
        title: "Usuários de autenticação criados",
        description: "Os usuários de exemplo foram criados com sucesso! Verifique o console para detalhes.",
      });
    } else {
      toast({
        title: "Erro ao criar usuários",
        description: "Não foi possível criar os usuários de exemplo.",
        variant: "destructive",
      });
    }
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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
        <div className="flex flex-wrap gap-4">
          <Button 
            variant="outline" 
            onClick={handleCreateExamples}
            size="lg"
            className="shadow-sm"
          >
            <Users className="h-5 w-5 mr-2" />
            Criar Clientes Exemplo
          </Button>
          <Button 
            variant="outline" 
            onClick={handleCreateAuthUsers}
            size="lg"
            className="shadow-sm"
          >
            <Users className="h-5 w-5 mr-2" />
            Criar Usuários Exemplo
          </Button>
          <Button onClick={() => setOpen(true)} size="lg" className="shadow-md">
            <Plus className="h-5 w-5 mr-2" />
            Novo Cliente
          </Button>
        </div>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-3 rounded-lg bg-muted p-1">
              <TabsTrigger value="all" className="rounded-md">Todos</TabsTrigger>
              <TabsTrigger value="individual" className="rounded-md">Pessoa Física</TabsTrigger>
              <TabsTrigger value="business" className="rounded-md">Pessoa Jurídica</TabsTrigger>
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
        </CardContent>
      </Card>

      <ClientFormDialog 
        open={open} 
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
