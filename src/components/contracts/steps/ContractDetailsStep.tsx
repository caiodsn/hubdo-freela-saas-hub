import React, { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CONTRACT_FIELDS, CLIENT_FIELDS, SERVICE_FIELDS, BUSINESS_FIELDS } from '@/types/contracts';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { supabase } from '@/integrations/supabase/client';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  CaseUpper,
  Strikethrough
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useQuery } from '@tanstack/react-query';

interface ContractDetailsStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
  contractType: 'custom' | 'template';
}

export function ContractDetailsStep({ formData, updateFormData, contractType }: ContractDetailsStepProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [editorContent, setEditorContent] = useState(formData.content || '');
  const popoverTriggerRef = React.useRef<HTMLDivElement>(null);

  // Fetch client data
  const { data: clientData } = useQuery({
    queryKey: ['client', formData.client_id],
    queryFn: async () => {
      if (!formData.client_id) return null;
      
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', formData.client_id)
        .single();
        
      if (error) {
        console.error('Error fetching client data:', error);
        return null;
      }
      return data;
    },
    enabled: !!formData.client_id
  });

  // Fetch service data
  const { data: serviceData } = useQuery({
    queryKey: ['service', formData.service_id],
    queryFn: async () => {
      if (!formData.service_id) return null;
      
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('id', formData.service_id)
        .single();
        
      if (error) {
        console.error('Error fetching service data:', error);
        return null;
      }
      return data;
    },
    enabled: !!formData.service_id
  });

  // Fetch business profile data
  const { data: businessProfileData } = useQuery({
    queryKey: ['business-profile'],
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
      return data;
    }
  });

  // Fetch user data to get email (since it's not in business_profiles)
  const { data: userData } = useQuery({
    queryKey: ['user-data'],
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

  const getAllFields = () => {
    return [
      ...CLIENT_FIELDS.map(field => ({ ...field, group: 'Cliente' })),
      ...SERVICE_FIELDS.map(field => ({ ...field, group: 'Serviço' })),
      ...BUSINESS_FIELDS.map(field => ({ ...field, group: 'Negócio' })),
      { key: '{{date.today}}', label: 'Data Atual', group: 'Data' },
      { key: '{{contract.value}}', label: 'Valor do Contrato', group: 'Contrato' },
      { key: '{{contract.start_date}}', label: 'Data de Início', group: 'Contrato' },
      { key: '{{contract.end_date}}', label: 'Data de Término', group: 'Contrato' },
      { key: '{{payment_terms}}', label: 'Condições de Pagamento', group: 'Contrato' }
    ];
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getFieldValue = (fieldKey: string): string => {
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
        ? formatCurrency(serviceData.price)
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
      return formatCurrency(formData.value || 0);
    }
    
    if (fieldKey.includes('contract.start_date') || fieldKey.includes('contrato.data_inicio')) {
      return formData.start_date ? new Date(formData.start_date).toLocaleDateString('pt-BR') : '';
    }
    
    if (fieldKey.includes('contract.end_date') || fieldKey.includes('contrato.data_fim')) {
      return formData.end_date ? new Date(formData.end_date).toLocaleDateString('pt-BR') : '';
    }
    
    if (fieldKey.includes('payment_terms') || fieldKey.includes('termos_pagamento')) {
      return formData.payment_terms || '';
    }
    
    return fieldKey;
  };

  const replaceFields = (text: string) => {
    if (!text) return '';

    const regex = /({{[^{}]+}})/g;
    return text.replace(regex, (match) => {
      return getFieldValue(match) || match;
    });
  };

  const processTextForPreview = (text: string) => {
    if (!text) return '';
    
    let htmlContent = text
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
      .replace(/^##### (.*$)/gm, '<h5>$1</h5>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/_(.*?)_/g, '<u>$1</u>')
      .replace(/~~(.*?)~~/g, '<s>$1</s>');
    
    const regex = /({{[^{}]+}})/g;
    htmlContent = htmlContent.replace(regex, (match) => {
      const value = getFieldValue(match);
      return `<span class="bg-blue-100 bg-opacity-50 px-1 rounded" title="${match}">${value}</span>`;
    });
    
    htmlContent = htmlContent.split('\n\n').map(paragraph => 
      paragraph ? `<p class="mb-4">${paragraph}</p>` : ''
    ).join('');
    
    return htmlContent;
  };

  useEffect(() => {
    if (contractType === 'template' && (!formData.content || formData.content.trim() === '')) {
      const defaultContent = `**CONTRATO DE PRESTAÇÃO DE SERVIÇOS**

Pelo presente instrumento particular, de um lado:

**CONTRATANTE:** **{{client.name}}**, **{{client.document}}**, residente à **{{client.address}}**, e-mail: **{{client.email}}**;

**CONTRATADO:** **{{business.name}}**, **{{business.document}}**, residente à **{{business.address}}**, e-mail: **{{business.email}}**;

As partes acima identificadas têm, entre si, justo e acertado o presente Contrato de Prestação de Serviços, que se regerá pelas cláusulas seguintes e pelas condições descritas no presente.

**1. DO OBJETO DO CONTRATO**

O presente contrato tem como OBJETO a prestação do serviço de **{{service.name}}** pelo CONTRATADO.

**2. DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO**

Pela prestação dos serviços, objeto deste contrato, o CONTRATANTE pagará ao CONTRATADO a quantia de **{{contract.value}}**, a ser paga da seguinte forma: **{{payment_terms}}**.

**3. DO PRAZO**

O presente contrato tem início em **{{contract.start_date}}** e término previsto para **{{contract.end_date}}**.

**4. DAS OBRIGAÇÕES DO CONTRATANTE**

a) Fornecer ao CONTRATADO todas as informações necessárias à realização do serviço;

b) Efetuar o pagamento na forma e prazo estabelecidos neste contrato.

**5. DAS OBRIGAÇÕES DO CONTRATADO**

a) Prestar os serviços descritos neste contrato;

b) Responsabilizar-se por todos os custos para execução do serviço.

**6. DA RESCISÃO**

O presente contrato poderá ser rescindido por qualquer uma das partes, mediante notificação expressa com 30 dias de antecedência.

**7. DO FORO**

Para dirimir quaisquer controvérsias oriundas do presente contrato, as partes elegem o foro da comarca do CONTRATADO.

E, por estarem assim justos e contratados, firmam o presente instrumento, em duas vias de igual teor.

Local e data: ______________________, **{{date.today}}**

____________________________
CONTRATANTE

____________________________
CONTRATADO`;

      updateFormData({ content: defaultContent });
      setEditorContent(defaultContent);
    }
  }, [formData.content, updateFormData, contractType]);

  const formatText = (command: string) => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    let formattedText = '';

    switch (command) {
      case 'h1':
        formattedText = `# ${selectedText}`;
        break;
      case 'h2':
        formattedText = `## ${selectedText}`;
        break;
      case 'h3':
        formattedText = `### ${selectedText}`;
        break;
      case 'h4':
        formattedText = `#### ${selectedText}`;
        break;
      case 'h5':
        formattedText = `##### ${selectedText}`;
        break;
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'underline':
        formattedText = `_${selectedText}_`;
        break;
      case 'strikethrough':
        formattedText = `~~${selectedText}~~`;
        break;
      case 'uppercase':
        formattedText = selectedText.toUpperCase();
        break;
      case 'align-left':
        formattedText = selectedText;
        break;
      case 'align-center':
        formattedText = selectedText.split('\n').map(line => `    ${line}    `).join('\n');
        break;
      case 'align-justify':
        formattedText = selectedText;
        break;
    }

    const newContent = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    setEditorContent(newContent);
    updateFormData({ content: newContent });
  };

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === '/') {
      e.preventDefault();
      setShowCommandPalette(true);
      if (popoverTriggerRef.current) {
        (popoverTriggerRef.current as any).click();
      }
    }
  }, []);

  const insertField = (field: string) => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBefore = textarea.value.substring(0, cursorPos);
    const textAfter = textarea.value.substring(cursorPos);
    
    const newContent = textBefore + ' ' + field + ' ' + textAfter;
    setEditorContent(newContent);
    updateFormData({ content: newContent });
    setShowCommandPalette(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Detalhes do Contrato</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="contract-title">Título do Contrato</Label>
          <Input
            id="contract-title"
            value={formData.title}
            onChange={(e) => updateFormData({ title: e.target.value })}
            placeholder="Ex: Contrato de Prestação de Serviços"
            className="mt-1.5"
          />
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <Label htmlFor="contract-content">Conteúdo do Contrato</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? 'Editar' : 'Visualizar'}
            </Button>
          </div>
          
          <Tabs defaultValue="editor">
            <TabsList className="w-full">
              <TabsTrigger value="editor" className="flex-1" onClick={() => setShowPreview(false)}>
                Editor
              </TabsTrigger>
              <TabsTrigger value="fields" className="flex-1">
                Campos Dinâmicos
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex-1" onClick={() => setShowPreview(true)}>
                Pré-visualização
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="editor" className="border rounded-md mt-2">
              <div className="border-b p-2 flex flex-wrap gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('h1')}
                >
                  <Heading1 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('h2')}
                >
                  <Heading2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('h3')}
                >
                  <Heading3 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('h4')}
                >
                  <Heading4 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('h5')}
                >
                  <Heading5 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('bold')}
                >
                  <Bold className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('italic')}
                >
                  <Italic className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('underline')}
                >
                  <Underline className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('strikethrough')}
                >
                  <Strikethrough className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('uppercase')}
                >
                  <CaseUpper className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('align-left')}
                >
                  <AlignLeft className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('align-center')}
                >
                  <AlignCenter className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => formatText('align-justify')}
                >
                  <AlignJustify className="h-4 w-4" />
                </Button>
              </div>
              <textarea
                className="w-full min-h-[400px] border-0 p-3 focus:outline-none focus:ring-0"
                value={editorContent}
                onChange={(e) => {
                  setEditorContent(e.target.value);
                  updateFormData({ content: e.target.value });
                }}
                onKeyDown={handleKeyPress}
              />
              <Popover open={showCommandPalette} onOpenChange={setShowCommandPalette}>
                <PopoverTrigger asChild>
                  <div ref={popoverTriggerRef} className="hidden" />
                </PopoverTrigger>
                <PopoverContent className="w-[520px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Procurar campo dinâmico..." />
                    <CommandList>
                      <CommandEmpty>Nenhum campo encontrado.</CommandEmpty>
                      <CommandGroup>
                        {getAllFields().map((field) => (
                          <CommandItem
                            key={field.key}
                            onSelect={() => insertField(field.key)}
                            className="flex justify-between"
                          >
                            <span>{field.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {field.key}
                            </span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </TabsContent>
            
            <TabsContent value="fields" className="border rounded-md p-4 mt-2">
              <div className="mb-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                  Clique em um campo para inseri-lo no contrato:
                </h4>
              </div>
              
              <ScrollArea className="h-[350px]">
                <div className="grid grid-cols-2 gap-2">
                  {getAllFields().map((field) => (
                    <Badge
                      key={field.key}
                      variant="outline"
                      className="cursor-pointer py-1.5 text-sm justify-start"
                      onClick={() => insertField(field.key)}
                    >
                      {field.label}
                      <span className="text-xs ml-1 text-muted-foreground">
                        {field.key}
                      </span>
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="preview" className="border rounded-md p-4 mt-2">
              <ScrollArea className="h-[400px]">
                <div className="prose max-w-none">
                  <div 
                    dangerouslySetInnerHTML={{ 
                      __html: processTextForPreview(editorContent) 
                    }} 
                  />
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
