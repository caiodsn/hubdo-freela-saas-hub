
import React, { useEffect, useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CONTRACT_FIELDS } from '@/types/contracts';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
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

interface ContractDetailsStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
  contractType: 'custom' | 'template';
}

export function ContractDetailsStep({ formData, updateFormData, contractType }: ContractDetailsStepProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [editorContent, setEditorContent] = useState(formData.content || '');

  useEffect(() => {
    if (!formData.content) {
      const defaultContent = `<h2>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</h2>
<p>Pelo presente instrumento particular, de um lado:</p>
<p><strong>CONTRATANTE:</strong> {{client.name}}, {{client.document}}, residente à {{client.address}}, e-mail: {{client.email}};</p>
<p><strong>CONTRATADO:</strong> {{business.name}}, {{business.document}}, residente à {{business.address}}, e-mail: {{business.email}};</p>
<p>As partes acima identificadas têm, entre si, justo e acertado o presente Contrato de Prestação de Serviços, que se regerá pelas cláusulas seguintes e pelas condições descritas no presente.</p>
<h3>1. DO OBJETO DO CONTRATO</h3>
<p>O presente contrato tem como OBJETO a prestação do serviço de {{service.name}} pelo CONTRATADO.</p>
<h3>2. DESCRIÇÃO DOS SERVIÇOS</h3>
<p>{{service.description}}</p>
<h3>3. DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO</h3>
<p>Pela prestação dos serviços, objeto deste contrato, o CONTRATANTE pagará ao CONTRATADO a quantia de {{contract.value}}, a ser paga da seguinte forma: {{payment_terms}}.</p>
<h3>4. DO PRAZO</h3>
<p>O presente contrato tem início em {{contract.start_date}} e término previsto para {{contract.end_date}}.</p>
<h3>5. DAS OBRIGAÇÕES DO CONTRATANTE</h3>
<p>a) Fornecer ao CONTRATADO todas as informações necessárias à realização do serviço;</p>
<p>b) Efetuar o pagamento na forma e prazo estabelecidos neste contrato.</p>
<h3>6. DAS OBRIGAÇÕES DO CONTRATADO</h3>
<p>a) Prestar os serviços descritos neste contrato;</p>
<p>b) Responsabilizar-se por todos os custos para execução do serviço.</p>
<h3>7. DA RESCISÃO</h3>
<p>O presente contrato poderá ser rescindido por qualquer uma das partes, mediante notificação expressa com 30 dias de antecedência.</p>
<h3>8. DO FORO</h3>
<p>Para dirimir quaisquer controvérsias oriundas do presente contrato, as partes elegem o foro da comarca do CONTRATADO.</p>
<p>E, por estarem assim justos e contratados, firmam o presente instrumento, em duas vias de igual teor.</p>
<p>Local e data: ______________________, {{date.today}}</p>
<p>____________________________<br>CONTRATANTE</p>
<p>____________________________<br>CONTRATADO</p>`;

      updateFormData({ content: defaultContent });
      setEditorContent(defaultContent);
    }
  }, [formData.content, updateFormData]);

  const formatText = (command: string) => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    let formattedText = '';

    switch (command) {
      case 'h1':
        formattedText = `<h1>${selectedText}</h1>`;
        break;
      case 'h2':
        formattedText = `<h2>${selectedText}</h2>`;
        break;
      case 'h3':
        formattedText = `<h3>${selectedText}</h3>`;
        break;
      case 'h4':
        formattedText = `<h4>${selectedText}</h4>`;
        break;
      case 'h5':
        formattedText = `<h5>${selectedText}</h5>`;
        break;
      case 'bold':
        formattedText = `<strong>${selectedText}</strong>`;
        break;
      case 'italic':
        formattedText = `<em>${selectedText}</em>`;
        break;
      case 'underline':
        formattedText = `<u>${selectedText}</u>`;
        break;
      case 'strikethrough':
        formattedText = `<s>${selectedText}</s>`;
        break;
      case 'uppercase':
        formattedText = selectedText.toUpperCase();
        break;
      case 'align-left':
        formattedText = `<div style="text-align: left">${selectedText}</div>`;
        break;
      case 'align-center':
        formattedText = `<div style="text-align: center">${selectedText}</div>`;
        break;
      case 'align-justify':
        formattedText = `<div style="text-align: justify">${selectedText}</div>`;
        break;
    }

    const newContent = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    setEditorContent(newContent);
    updateFormData({ content: newContent });
  };

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === '/') {
      setShowCommandPalette(true);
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

  // Create a valid PopoverTrigger that's not directly connected to Popover
  // but can still be triggered programmatically
  const triggerRef = React.useRef(null);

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
                onKeyPress={handleKeyPress}
              />
              <Popover open={showCommandPalette} onOpenChange={setShowCommandPalette}>
                <PopoverTrigger asChild>
                  <div ref={triggerRef} className="hidden" />
                </PopoverTrigger>
                <PopoverContent className="w-[520px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Procurar campo dinâmico..." />
                    <CommandList>
                      <CommandEmpty>Nenhum campo encontrado.</CommandEmpty>
                      <CommandGroup>
                        {CONTRACT_FIELDS.map((field) => (
                          <CommandItem
                            key={field.key}
                            onSelect={() => insertField(field.key)}
                          >
                            {field.label}
                            <span className="ml-2 text-xs text-muted-foreground">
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
                  {CONTRACT_FIELDS.map((field) => (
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
                  <div dangerouslySetInnerHTML={{ __html: editorContent }} />
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
