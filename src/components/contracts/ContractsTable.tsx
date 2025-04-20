
import { useState } from 'react';
import { FileText, MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ViewContractDialog } from './ViewContractDialog';
import { EditContractDialog } from './EditContractDialog';
import { DeleteContractDialog } from './DeleteContractDialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Define the contract interface to match database structure
interface DBContract {
  id: string;
  title: string;
  client_id: string;
  user_id: string;
  service_id?: string;
  start_date: string;
  end_date?: string;
  value: number;
  installments?: number;
  payment_method?: string;
  payment_terms?: string;
  status: 'draft' | 'active' | 'completed' | 'canceled';
  content: string;
  created_at: string;
  updated_at: string;
  type: 'custom' | 'template';
  template_id?: string;
}

interface ContractsTableProps {
  contracts: DBContract[];
  onRefresh: () => void;
}

export function ContractsTable({ contracts, onRefresh }: ContractsTableProps) {
  const [viewContract, setViewContract] = useState<DBContract | null>(null);
  const [editContract, setEditContract] = useState<DBContract | null>(null);
  const [deleteContract, setDeleteContract] = useState<DBContract | null>(null);
  const { toast } = useToast();
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-gray-100">Rascunho</Badge>;
      case 'active':
        return <Badge variant="default" className="bg-green-500">Ativo</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-blue-500">Concluído</Badge>;
      case 'canceled':
        return <Badge variant="destructive">Cancelado</Badge>;
      default:
        return <Badge variant="outline">Desconhecido</Badge>;
    }
  };

  if (contracts.length === 0) {
    return (
      <div className="text-center py-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
          <FileText className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium mb-2">Nenhum contrato encontrado</h3>
        <p className="text-muted-foreground mb-4">Você ainda não criou nenhum contrato.</p>
        <Button 
          variant="outline" 
          onClick={() => window.location.href = "#new-contract"}
        >
          Criar um contrato
        </Button>
      </div>
    );
  }

  const handleExportToPdf = async (contract: DBContract) => {
    try {
      // Fetch the complete contract data first
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', contract.id)
        .single();
      
      if (error) throw error;
      
      // Validate contract status before setting state
      // Type assertion to ensure status is of the correct type
      const validatedData = {
        ...data,
        status: validateContractStatus(data.status)
      } as DBContract;
      
      // Open the view dialog to use its PDF export functionality
      setViewContract(validatedData);
    } catch (error) {
      console.error("Erro ao buscar dados do contrato:", error);
      toast({
        title: "Erro ao exportar PDF",
        description: "Não foi possível buscar os dados do contrato. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  // Helper function to validate the contract status
  const validateContractStatus = (status: string): 'draft' | 'active' | 'completed' | 'canceled' => {
    const validStatuses = ['draft', 'active', 'completed', 'canceled'] as const;
    if (validStatuses.includes(status as any)) {
      return status as 'draft' | 'active' | 'completed' | 'canceled';
    }
    return 'draft'; // Default fallback if an invalid status is received
  };

  return (
    <>
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Início</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contracts.map((contract) => (
              <TableRow key={contract.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <FileText size={16} />
                    {contract.title}
                  </div>
                </TableCell>
                <TableCell>{contract.client_id || 'N/A'}</TableCell>
                <TableCell>
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(contract.value)}
                </TableCell>
                <TableCell>
                  {format(new Date(contract.start_date), 'dd/MM/yyyy', { locale: ptBR })}
                </TableCell>
                <TableCell>{getStatusBadge(contract.status)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Abrir menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setViewContract(contract)}>
                        <Eye className="mr-2 h-4 w-4" />
                        <span>Visualizar</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setEditContract(contract)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Editar</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExportToPdf(contract)}>
                        <FileText className="mr-2 h-4 w-4" />
                        <span>Exportar PDF</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeleteContract(contract)}
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Excluir</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {viewContract && (
        <ViewContractDialog
          contract={viewContract}
          open={!!viewContract}
          onClose={() => setViewContract(null)}
        />
      )}

      {editContract && (
        <EditContractDialog
          contract={editContract}
          open={!!editContract}
          onClose={() => setEditContract(null)}
          onSuccess={() => {
            onRefresh();
            setEditContract(null);
            toast({
              title: "Contrato atualizado",
              description: "O contrato foi atualizado com sucesso."
            });
          }}
        />
      )}

      {deleteContract && (
        <DeleteContractDialog
          contract={deleteContract}
          open={!!deleteContract}
          onClose={() => setDeleteContract(null)}
          onSuccess={() => {
            onRefresh();
            setDeleteContract(null);
            toast({
              title: "Contrato excluído",
              description: "O contrato foi excluído com sucesso."
            });
          }}
        />
      )}
    </>
  );
}
