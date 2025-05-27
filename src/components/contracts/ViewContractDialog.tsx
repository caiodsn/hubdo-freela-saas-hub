import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import html2pdf from 'html2pdf.js';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { BusinessProfile } from '@/types/business';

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
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  // Fetch client data
  const { data: clientData } = useQuery({
    queryKey: ['client-view', contract.client_id],
    queryFn: async () => {
      if (!contract.client_id) return null;
      
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', contract.client_id)
        .single();
        
      if (error) {
        console.error('Error fetching client data:', error);
        return null;
      }
      return data;
    },
    enabled: !!contract.client_id
  });

  // Fetch service data
  const { data: serviceData } = useQuery({
    queryKey: ['service-view', contract.service_id],
    queryFn: async () => {
      if (!contract.service_id) return null;
      
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('id', contract.service_id)
        .single();
        
      if (error) {
        console.error('Error fetching service data:', error);
        return null;
      }
      return data;
    },
    enabled: !!contract.service_id
  });

  // Fetch business profile data
  const { data: businessProfileData } = useQuery<BusinessProfile | null>({
    queryKey: ['business-profile-view'],
    queryFn: async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.user?.id) return null;
      
      const { data, error } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', sessionData.session.user.id)
        .maybeSingle();
        
      if (error) {
        console.error('Error fetching business profile data:', error);
        return null;
      }
      return data as BusinessProfile;
    }
  });

  // Fetch user data to get email (since it's not in business_profiles)
  const { data: userData } = useQuery({
    queryKey: ['user-data-view'],
    queryFn: async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.user?.id) return null;
      
      const { data, error } = await supabase
        .from('app_users')
        .select('email')
        .eq('auth_id', sessionData.session.user.id)
        .maybeSingle();
        
      if (error) {
        console.error('Error fetching user data:', error);
        return null;
      }
      return data;
    }
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getFieldValue = (fieldKey: string): string => {
    // Check for both camel case and Portuguese versions of keys
    
    // Client fields - handle both English and Portuguese versions
    if (fieldKey.includes('client.name') || fieldKey.includes('cliente.name') || fieldKey.includes('cliente.nome')) {
      if (clientData?.type === 'individual') {
        return `${clientData?.first_name || ''} ${clientData?.last_name || ''}`.trim();
      } else {
        return clientData?.trading_name || clientData?.company_name || '';
      }
    }
    
    if (fieldKey.includes('client.email') || fieldKey.includes('cliente.email')) {
      return clientData?.email || '';
    }
    
    if (fieldKey.includes('client.phone') || fieldKey.includes('cliente.phone') || fieldKey.includes('cliente.telefone')) {
      return clientData?.phone || '';
    }
    
    if (fieldKey.includes('client.address') || fieldKey.includes('cliente.address') || fieldKey.includes('cliente.endereco')) {
      return clientData?.address || '';
    }
    
    if (fieldKey.includes('client.company') || fieldKey.includes('cliente.company') || fieldKey.includes('cliente.empresa')) {
      return clientData?.company_name || '';
    }
    
    if (fieldKey.includes('client.document') || fieldKey.includes('cliente.document') || fieldKey.includes('cliente.documento')) {
      return clientData?.cpf || clientData?.cnpj || '';
    }
    
    // Service fields - handle both English and Portuguese versions
    if (fieldKey.includes('service.name') || fieldKey.includes('servico.name') || fieldKey.includes('servico.nome')) {
      return serviceData?.name || '';
    }
    
    if (fieldKey.includes('service.description') || fieldKey.includes('servico.description') || fieldKey.includes('servico.descricao')) {
      return serviceData?.description || '';
    }
    
    if (fieldKey.includes('service.price') || fieldKey.includes('servico.price') || fieldKey.includes('servico.preco')) {
      return serviceData?.price 
        ? `R$ ${Number(serviceData.price).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : '';
    }
    
    if (fieldKey.includes('service.duration') || fieldKey.includes('servico.duration') || fieldKey.includes('servico.duracao')) {
      return serviceData?.duration || '';
    }
    
    // Business fields - handle both English and Portuguese versions
    if (fieldKey.includes('business.name') || fieldKey.includes('empresa.name') || fieldKey.includes('empresa.nome')) {
      return businessProfileData?.company_name || '';
    }
    
    if (fieldKey.includes('business.email') || fieldKey.includes('empresa.email')) {
      return userData?.email || ''; // Use userData for email
    }
    
    if (fieldKey.includes('business.phone') || fieldKey.includes('empresa.phone') || fieldKey.includes('empresa.telefone')) {
      // Get phone from business profile or use an empty string if it doesn't exist
      return businessProfileData?.phone || '';
    }
    
    if (fieldKey.includes('business.address') || fieldKey.includes('empresa.address') || fieldKey.includes('empresa.endereco')) {
      return businessProfileData ? 
        `${businessProfileData.street || ''}, ${businessProfileData.number || ''}` : '';
    }
    
    if (fieldKey.includes('business.document') || fieldKey.includes('empresa.document') || fieldKey.includes('empresa.documento')) {
      return businessProfileData?.cnpj || businessProfileData?.cpf || '';
    }
    
    // Date fields
    if (fieldKey.includes('date.today') || fieldKey.includes('data.hoje')) {
      return new Date().toLocaleDateString('pt-BR');
    }
    
    // Contract fields
    if (fieldKey.includes('contract.value') || fieldKey.includes('contrato.valor')) {
      return formatCurrency(contract.value || 0);
    }
    
    if (fieldKey.includes('contract.start_date') || fieldKey.includes('contrato.data_inicio')) {
      return contract.start_date ? format(new Date(contract.start_date), 'dd/MM/yyyy', { locale: ptBR }) : '';
    }
    
    if (fieldKey.includes('contract.end_date') || fieldKey.includes('contrato.data_fim')) {
      return contract.end_date ? format(new Date(contract.end_date), 'dd/MM/yyyy', { locale: ptBR }) : '';
    }
    
    if (fieldKey.includes('payment_terms') || fieldKey.includes('termos_pagamento')) {
      return contract.payment_terms || '';
    }
    
    return fieldKey; // Return the field key when no match is found
  };

  const processContractContent = (content: string, forPdf: boolean = false) => {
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
    
    // Replace dynamic fields with their values
    const regex = /({{[^{}]+}})/g;
    htmlContent = htmlContent.replace(regex, (match) => {
      const value = getFieldValue(match);
      // Para PDF, não incluir o fundo azul
      if (forPdf) {
        return value;
      }
      // Para visualização, manter o fundo azul
      return `<span class="bg-blue-100 bg-opacity-50 px-1 rounded" title="${match}">${value}</span>`;
    });
    
    return htmlContent;
  };

  const handleExportPdf = async () => {
    try {
      setIsExporting(true);
      
      // Create element to export with proper content replacement (sem fundo azul)
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="padding: 40px; font-family: Arial, sans-serif;">
          <h1 style="text-align: center; margin-bottom: 20px;">${contract.title || 'Contrato'}</h1>
          <div>${processContractContent(contract.content, true)}</div>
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
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: processContractContent(contract.content, false) }} />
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
