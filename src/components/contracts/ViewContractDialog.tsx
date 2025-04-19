
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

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

interface ViewContractDialogProps {
  contract: DBContract;
  open: boolean;
  onClose: () => void;
}

export function ViewContractDialog({ contract, open, onClose }: ViewContractDialogProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleExportPdf = () => {
    // PDF export functionality would be implemented here
    console.log("Export to PDF:", contract);
    alert("Exportação para PDF será implementada em breve!");
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>{contract.title}</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Valor:</span>
              <p className="font-medium">{formatCurrency(contract.value)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Status:</span>
              <p className="font-medium capitalize">{contract.status}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Data de Início:</span>
              <p className="font-medium">
                {format(new Date(contract.start_date), 'dd/MM/yyyy', { locale: ptBR })}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Data de Término:</span>
              <p className="font-medium">
                {contract.end_date 
                  ? format(new Date(contract.end_date), 'dd/MM/yyyy', { locale: ptBR })
                  : 'Indeterminado'
                }
              </p>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h3 className="font-medium mb-2">Conteúdo do Contrato:</h3>
            <ScrollArea className="h-[400px] border rounded-md p-4">
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: contract.content }} />
            </ScrollArea>
          </div>
          
          <div className="flex justify-end">
            <Button variant="outline" onClick={handleExportPdf}>
              <FileText className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
