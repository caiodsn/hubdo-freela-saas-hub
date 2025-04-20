
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ContractsTable } from '@/components/contracts/ContractsTable';
import { NewContractDialog } from '@/components/contracts/NewContractDialog';

// Define a proper interface that matches the database structure
interface DBContract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  service_id?: string;
  start_date: string;
  end_date?: string;
  value: number;
  status: 'draft' | 'active' | 'completed' | 'canceled';
  content: string;
  created_at: string;
  updated_at: string;
  type: 'custom' | 'template';
  template_id?: string;
}

export default function ContractsPage() {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  
  const { data: contracts, isLoading, error, refetch } = useQuery({
    queryKey: ['contracts'],
    queryFn: async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session?.user?.id) {
          console.error("Auth session error:", sessionError);
          throw new Error('Usuário não autenticado');
        }
        
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
        
        return data as DBContract[] || [];
      } catch (error) {
        console.error("Error loading contracts:", error);
        throw error;
      }
    },
    // Increase staleTime to avoid unnecessary refetches
    staleTime: 1000 * 60 * 5, // 5 minutes
    // Use refetchOnWindowFocus to refresh data when user comes back to the app
    refetchOnWindowFocus: true,
    // Use refetchOnMount to ensure we have fresh data when navigating to this page
    refetchOnMount: true
  });

  const handleSuccess = () => {
    refetch();
    setOpen(false);
    toast({
      title: "Contrato adicionado",
      description: "O contrato foi adicionado com sucesso",
      duration: 3000,
    });
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (error) {
    console.error("Error loading contracts:", error);
  }

  const filteredContracts = contracts?.filter((contract: DBContract) => 
    contract.title?.toLowerCase().includes(searchTerm.toLowerCase()) || ''
  ) || [];

  const draftContracts = filteredContracts.filter(contract => contract.status === 'draft');
  const activeContracts = filteredContracts.filter(contract => contract.status === 'active');
  const completedContracts = filteredContracts.filter(contract => contract.status === 'completed');
  const canceledContracts = filteredContracts.filter(contract => contract.status === 'canceled');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Contratos</h1>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Buscar contratos..."
              className="pl-8 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => setOpen(true)} size="lg" className="shadow-md">
            <Plus className="h-5 w-5 mr-2" />
            Novo Contrato
          </Button>
        </div>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-5 rounded-lg bg-muted p-1">
              <TabsTrigger value="all">Todos</TabsTrigger>
              <TabsTrigger value="draft">Rascunhos</TabsTrigger>
              <TabsTrigger value="active">Ativos</TabsTrigger>
              <TabsTrigger value="completed">Concluídos</TabsTrigger>
              <TabsTrigger value="canceled">Cancelados</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ContractsTable contracts={filteredContracts} onRefresh={refetch} />
              )}
            </TabsContent>
            
            <TabsContent value="draft" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ContractsTable contracts={draftContracts} onRefresh={refetch} />
              )}
            </TabsContent>
            
            <TabsContent value="active" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ContractsTable contracts={activeContracts} onRefresh={refetch} />
              )}
            </TabsContent>
            
            <TabsContent value="completed" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ContractsTable contracts={completedContracts} onRefresh={refetch} />
              )}
            </TabsContent>
            
            <TabsContent value="canceled" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ContractsTable contracts={canceledContracts} onRefresh={refetch} />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <NewContractDialog 
        open={open} 
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
