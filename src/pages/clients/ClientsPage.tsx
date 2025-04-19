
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
import { Card, CardContent } from '@/components/ui/card';

export default function ClientsPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const { data: clients, isLoading, error, refetch } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        console.error("Auth session error:", sessionError);
        throw new Error('Usuário não autenticado');
      }
      
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Database error:", error);
        throw error;
      }
      
      return data || [];
    }
  });

  const handleSuccess = () => {
    refetch();
    setOpen(false);
    toast({
      title: "Cliente adicionado",
      description: "O cliente foi adicionado com sucesso",
      duration: 3000, // Add explicit duration of 3 seconds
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
      duration: 3000, // Add explicit duration
    });
  }

  const individualClients = clients?.filter(client => client.type === 'individual') || [];
  const businessClients = clients?.filter(client => client.type === 'business') || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
        <Button onClick={() => setOpen(true)} size="lg" className="shadow-md">
          <Plus className="h-5 w-5 mr-2" />
          Novo Cliente
        </Button>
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
