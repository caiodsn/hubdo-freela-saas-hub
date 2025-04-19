
import { Button } from "@/components/ui/button";
import { FileText, Pencil, Trash2, Flag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface ContractsTableProps {
  onEdit: (contract: any) => void;
  onDelete: (contract: any) => void;
}

export function ContractsTable({ onEdit, onDelete }: ContractsTableProps) {
  const navigate = useNavigate();
  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contracts')
        .select(`
          *,
          clients (
            id,
            first_name,
            last_name,
            company_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    }
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'draft':
        return 'secondary';
      case 'active':
        return 'default';
      case 'completed':
        return 'success';
      case 'canceled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'draft': 'Rascunho',
      'active': 'Ativo',
      'completed': 'Concluído',
      'canceled': 'Cancelado'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const handlePreviewContract = (contract: any) => {
    navigate(`/contracts/editor/${contract.client_id}`, { 
      state: { contract } 
    });
  };

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  if (!contracts?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-3 bg-muted/20 rounded-lg">
        <p className="text-lg font-medium text-muted-foreground">Nenhum contrato encontrado</p>
        <p className="text-sm text-muted-foreground">Adicione um novo contrato utilizando o botão acima</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {contracts.map((contract) => (
        <Card key={contract.id} className="flex flex-col">
          <CardContent className="pt-6 flex-grow">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <h3 className="font-medium truncate">{contract.title}</h3>
                <Badge variant={getStatusVariant(contract.status)} className="flex items-center gap-1">
                  <Flag className="h-3 w-3" />
                  {getStatusLabel(contract.status)}
                </Badge>
              </div>
              
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Cliente: </span>
                  <span className="font-medium">
                    {contract.clients?.company_name || 
                      `${contract.clients?.first_name} ${contract.clients?.last_name}`}
                  </span>
                </div>
                
                <div>
                  <span className="text-muted-foreground">Valor: </span>
                  <span className="font-medium">
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    }).format(contract.value)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="border-t pt-4">
            <div className="flex justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePreviewContract(contract)}
              >
                <FileText className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(contract)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(contract)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
