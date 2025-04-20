
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import html2pdf from 'html2pdf.js';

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
  client?: {
    name: string;
    email: string;
    phone: string;
    address: string;
    company_name?: string;
    cpf?: string;
    cnpj?: string;
  };
  service?: {
    name: string;
    description: string;
    price: number;
    duration: string;
  };
  businessProfile?: {
    company_name: string;
    email: string;
    phone: string;
    street: string;
    number: string;
    cnpj?: string;
    cpf?: string;
  };
}

interface ViewContractDialogProps {
  contract: DBContract;
  open: boolean;
  onClose: () => void;
}

export function ViewContractDialog({ contract, open, onClose }: ViewContractDialogProps) {
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getFieldValue = (fieldKey: string, data: DBContract): string => {
    // Check for both camel case and Portuguese versions of keys
    switch (fieldKey) {
      // Client fields - handle both English and Portuguese versions
      case '{{client.name}}': 
      case '{{cliente.name}}': 
        return data.client?.name || '';
      case '{{client.email}}': 
      case '{{cliente.email}}': 
        return data.client?.email || '';
      case '{{client.phone}}': 
      case '{{cliente.phone}}':
      case '{{cliente.telefone}}':  
        return data.client?.phone || '';
      case '{{client.address}}': 
      case '{{cliente.address}}':
      case '{{cliente.endereco}}': 
        return data.client?.address || '';
      case '{{client.company}}': 
      case '{{cliente.company}}':
      case '{{cliente.empresa}}': 
        return data.client?.company_name || '';
      case '{{client.document}}': 
      case '{{cliente.document}}':
      case '{{cliente.documento}}': 
        return data.client?.cpf || data.client?.cnpj || '';
      
      // Service fields - handle both English and Portuguese versions
      case '{{service.name}}':
      case '{{servico.name}}':
      case '{{servico.nome}}': 
        return data.service?.name || '';
      case '{{service.description}}': 
      case '{{servico.description}}':
      case '{{servico.descricao}}': 
        return data.service?.description || '';
      case '{{service.price}}': 
      case '{{servico.price}}':
      case '{{servico.preco}}': 
        return data.service?.price 
          ? `R$ ${Number(data.service.price).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : '';
      case '{{service.duration}}': 
      case '{{servico.duration}}':
      case '{{servico.duracao}}': 
        return data.service?.duration || '';
      
      // Business fields - handle both English and Portuguese versions
      case '{{business.name}}': 
      case '{{empresa.name}}':
      case '{{empresa.nome}}': 
        return data.businessProfile?.company_name || '';
      case '{{business.email}}': 
      case '{{empresa.email}}': 
        return data.businessProfile?.email || '';
      case '{{business.phone}}': 
      case '{{empresa.phone}}':
      case '{{empresa.telefone}}': 
        return data.businessProfile?.phone || '';
      case '{{business.address}}': 
      case '{{empresa.address}}':
      case '{{empresa.endereco}}': 
        return data.businessProfile ? 
          `${data.businessProfile.street || ''}, ${data.businessProfile.number || ''}` : '';
      case '{{business.document}}': 
      case '{{empresa.document}}':
      case '{{empresa.documento}}': 
        return data.businessProfile?.cnpj || data.businessProfile?.cpf || '';
      
      // Date fields
      case '{{date.today}}':
      case '{{data.hoje}}': 
        return new Date().toLocaleDateString('pt-BR');
      
      // Contract fields
      case '{{contract.value}}':
      case '{{contrato.valor}}': 
        return formatCurrency(data.value || 0);
      case '{{contract.start_date}}':
      case '{{contrato.data_inicio}}': 
        return data.start_date ? format(new Date(data.start_date), 'dd/MM/yyyy', { locale: ptBR }) : '';
      case '{{contract.end_date}}':
      case '{{contrato.data_fim}}': 
        return data.end_date ? format(new Date(data.end_date), 'dd/MM/yyyy', { locale: ptBR }) : '';
      case '{{payment_terms}}':
      case '{{termos_pagamento}}': 
        return data.payment_terms || '';
      default: return fieldKey; // Return the field key when no match is found
    }
  };

  const processContractContent = (content: string) => {
    if (!content) return '';

    // Apply markdown-style formatting to HTML
    let htmlContent = content
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
      .replace(/^##### (.*$)/gm, '<h5>$1</h5>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/_(.*?)_/g, '<u>$1</u>')
      .replace(/~~(.*?)~~/g, '<s>$1</s>');
    
    // Break into paragraphs
    htmlContent = htmlContent.split('\n\n').map(paragraph => 
      paragraph ? `<p class="mb-4">${paragraph}</p>` : ''
    ).join('');
    
    // Replace dynamic fields with their values, highlighted with styling
    const regex = /({{[^{}]+}})/g;
    htmlContent = htmlContent.replace(regex, (match) => {
      const value = getFieldValue(match, contract);
      return `<span class="bg-blue-100 bg-opacity-50 px-1 rounded" title="${match}">${value}</span>`;
    });
    
    return htmlContent;
  };

  const handleExportPdf = async () => {
    try {
      setIsExporting(true);
      
      // Create element to export with proper content replacement
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="padding: 40px; font-family: Arial, sans-serif;">
          <h1 style="text-align: center; margin-bottom: 20px;">${contract.title || 'Contrato'}</h1>
          <div>${processContractContent(contract.content)}</div>
        </div>
      `;
      
      // PDF options
      const options = {
        margin: 10,
        filename: `${contract.title || 'contrato'}_${format(new Date(), 'dd-MM-yyyy')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // Generate and download PDF
      await html2pdf().set(options).from(element).save();
      
      toast({
        title: "PDF gerado com sucesso",
        description: "O contrato foi exportado para PDF.",
      });
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      toast({
        title: "Erro na exportação",
        description: "Não foi possível exportar o PDF. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>{contract.title || 'Contrato'}</DialogTitle>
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
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: processContractContent(contract.content) }} />
            </ScrollArea>
          </div>
          
          <div className="flex justify-end">
            <Button 
              variant="outline" 
              onClick={handleExportPdf}
              disabled={isExporting}
            >
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exportando...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Exportar PDF
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
