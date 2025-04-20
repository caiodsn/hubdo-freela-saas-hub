
import React, { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CONTRACT_TEMPLATES_CATEGORIES, CLIENT_FIELDS, SERVICE_FIELDS, BUSINESS_FIELDS } from '@/types/contracts';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  CaseUpper,
  Strikethrough
} from 'lucide-react';

interface AddContractTemplateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddContractTemplateDialog({ open, onClose, onSuccess }: AddContractTemplateDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const { toast } = useToast();
  const popoverTriggerRef = React.useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim() || !category) {
      toast({
        title: 'Dados incompletos',
        description: 'Por favor, preencha todos os campos.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data: userData } = await supabase.auth.getSession();
      
      if (!userData.session?.user.id) {
        throw new Error('Usuário não autenticado');
      }

      const { error } = await supabase
        .from('contract_templates')
        .insert({
          title,
          content,
          category,
          user_id: userData.session.user.id,
          is_system: true
        });

      if (error) throw error;

      toast({
        title: 'Modelo de contrato criado',
        description: 'O modelo foi adicionado com sucesso.',
      });
      
      handleClose();
      onSuccess();
    } catch (error) {
      console.error('Erro ao criar modelo de contrato:', error);
      toast({
        title: 'Erro ao criar modelo',
        description: 'Não foi possível adicionar o modelo de contrato.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setCategory('general');
    setContent('');
    onClose();
  };

  const getAllFields = () => {
    return [
      ...CLIENT_FIELDS.map(field => ({ ...field, group: 'Cliente' })),
      ...SERVICE_FIELDS.map(field => ({ ...field, group: 'Serviço' })),
      ...BUSINESS_FIELDS.map(field => ({ ...field, group: 'Negócio' })),
      { key: "{{date.today}}", label: 'Data Atual', example: "01/01/2023", group: 'Data' },
      { key: "{{contract.value}}", label: 'Valor do Contrato', example: "R$ 10.000,00", group: 'Contrato' },
      { key: "{{contract.start_date}}", label: 'Data de Início', example: "01/01/2023", group: 'Contrato' },
      { key: "{{contract.end_date}}", label: 'Data de Término', example: "01/02/2023", group: 'Contrato' },
      { key: "{{payment_terms}}", label: 'Condições de Pagamento', example: "Em 3x sem juros", group: 'Contrato' }
    ];
  };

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
      case 'align-right':
        formattedText = selectedText.split('\n').map(line => `${' '.repeat(40)}${line}`).join('\n');
        break;
      case 'align-justify':
        formattedText = selectedText;
        break;
      default:
        formattedText = selectedText;
    }

    const newContent = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    setContent(newContent);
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
    setContent(newContent);
    setShowCommandPalette(false);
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
    
    const regex = /(\{\{[^{}]+\}\})/g;
    htmlContent = htmlContent.replace(regex, (match) => {
      return `<span class="bg-blue-100 bg-opacity-50 px-1 rounded" title="${match}">${match}</span>`;
    });
    
    htmlContent = htmlContent.split('\n\n').map(paragraph => 
      paragraph ? `<p class="mb-4">${paragraph}</p>` : ''
    ).join('');
    
    return htmlContent;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Modelo de Contrato</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4 overflow-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="template-title">Título do Modelo</Label>
              <Input
                id="template-title"
                placeholder="Ex: Contrato de Prestação de Serviços"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-category">Categoria</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CONTRACT_TEMPLATES_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center mb-2">
              <Label htmlFor="template-content">Conteúdo do Modelo</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? 'Editar' : 'Visualizar'}
              </Button>
            </div>
            
            <Tabs defaultValue="editor" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="editor" className="flex-1" onClick={() => setShowPreview(false)}>
                  Editor
                </TabsTrigger>
                <TabsTrigger value="fields" className="flex-1">
                  Parâmetros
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
                    title="Título H1"
                  >
                    <Heading1 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('h2')}
                    title="Título H2"
                  >
                    <Heading2 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('h3')}
                    title="Título H3"
                  >
                    <Heading3 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('h4')}
                    title="Título H4"
                  >
                    <Heading4 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('h5')}
                    title="Título H5"
                  >
                    <Heading5 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('bold')}
                    title="Negrito"
                  >
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('italic')}
                    title="Itálico"
                  >
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('underline')}
                    title="Sublinhado"
                  >
                    <Underline className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('strikethrough')}
                    title="Tachado"
                  >
                    <Strikethrough className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('uppercase')}
                    title="Caixa Alta"
                  >
                    <CaseUpper className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('align-left')}
                    title="Alinhar à Esquerda"
                  >
                    <AlignLeft className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('align-center')}
                    title="Centralizar"
                  >
                    <AlignCenter className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('align-right')}
                    title="Alinhar à Direita"
                  >
                    <AlignRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => formatText('align-justify')}
                    title="Justificar"
                  >
                    <AlignJustify className="h-4 w-4" />
                  </Button>
                </div>
                <textarea
                  className="w-full min-h-[400px] border-0 p-3 focus:outline-none focus:ring-0"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Digite o conteúdo do modelo de contrato aqui..."
                />
                <Popover open={showCommandPalette} onOpenChange={setShowCommandPalette}>
                  <PopoverTrigger asChild>
                    <div ref={popoverTriggerRef} className="hidden" />
                  </PopoverTrigger>
                  <PopoverContent className="w-[520px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Procurar parâmetro..." />
                      <CommandList className="max-h-[300px]">
                        <CommandEmpty>Nenhum parâmetro encontrado</CommandEmpty>
                        {['Cliente', 'Serviço', 'Negócio', 'Contrato', 'Data'].map((group) => (
                          <CommandGroup key={group} heading={group}>
                            {getAllFields()
                              .filter(field => field.group === group)
                              .map(field => (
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
                              ))
                            }
                          </CommandGroup>
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </TabsContent>
              
              <TabsContent value="fields" className="border rounded-md p-4 mt-2">
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Clique em um parâmetro para inseri-lo no modelo:
                  </h4>
                </div>
                
                <ScrollArea className="h-[350px]">
                  <div>
                    <h3 className="text-base font-semibold mb-2">Parâmetros do Cliente</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {CLIENT_FIELDS.map((field) => (
                        <Badge
                          key={field.key}
                          variant="outline"
                          className="cursor-pointer py-1.5 text-sm justify-start"
                          onClick={() => insertField(field.key)}
                        >
                          <span className="truncate">{field.label}</span>
                          <span className="text-xs ml-1 text-muted-foreground truncate">
                            {field.key}
                          </span>
                        </Badge>
                      ))}
                    </div>
                    
                    <h3 className="text-base font-semibold mb-2">Parâmetros do Serviço</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {SERVICE_FIELDS.map((field) => (
                        <Badge
                          key={field.key}
                          variant="outline"
                          className="cursor-pointer py-1.5 text-sm justify-start"
                          onClick={() => insertField(field.key)}
                        >
                          <span className="truncate">{field.label}</span>
                          <span className="text-xs ml-1 text-muted-foreground truncate">
                            {field.key}
                          </span>
                        </Badge>
                      ))}
                    </div>
                    
                    <h3 className="text-base font-semibold mb-2">Parâmetros do Negócio</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {BUSINESS_FIELDS.map((field) => (
                        <Badge
                          key={field.key}
                          variant="outline"
                          className="cursor-pointer py-1.5 text-sm justify-start"
                          onClick={() => insertField(field.key)}
                        >
                          <span className="truncate">{field.label}</span>
                          <span className="text-xs ml-1 text-muted-foreground truncate">
                            {field.key}
                          </span>
                        </Badge>
                      ))}
                    </div>
                    
                    <h3 className="text-base font-semibold mb-2">Parâmetros do Contrato</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <Badge
                        variant="outline"
                        className="cursor-pointer py-1.5 text-sm justify-start"
                        onClick={() => insertField("{{date.today}}")}
                      >
                        <span className="truncate">Data Atual</span>
                        <span className="text-xs ml-1 text-muted-foreground truncate">
                          {"{{{date.today}}"} {/* Fixed: Escaped curly braces */}
                        </span>
                      </Badge>
                      <Badge
                        variant="outline"
                        className="cursor-pointer py-1.5 text-sm justify-start"
                        onClick={() => insertField("{{contract.value}}")}
                      >
                        <span className="truncate">Valor do Contrato</span>
                        <span className="text-xs ml-1 text-muted-foreground truncate">
                          {"{{{contract.value}}"} {/* Fixed: Escaped curly braces */}
                        </span>
                      </Badge>
                      <Badge
                        variant="outline"
                        className="cursor-pointer py-1.5 text-sm justify-start"
                        onClick={() => insertField("{{contract.start_date}}")}
                      >
                        <span className="truncate">Data de Início</span>
                        <span className="text-xs ml-1 text-muted-foreground truncate">
                          {"{{{contract.start_date}}"} {/* Fixed: Escaped curly braces */}
                        </span>
                      </Badge>
                      <Badge
                        variant="outline"
                        className="cursor-pointer py-1.5 text-sm justify-start"
                        onClick={() => insertField("{{contract.end_date}}")}
                      >
                        <span className="truncate">Data de Término</span>
                        <span className="text-xs ml-1 text-muted-foreground truncate">
                          {"{{{contract.end_date}}"} {/* Fixed: Escaped curly braces */}
                        </span>
                      </Badge>
                      <Badge
                        variant="outline"
                        className="cursor-pointer py-1.5 text-sm justify-start"
                        onClick={() => insertField("{{payment_terms}}")}
                      >
                        <span className="truncate">Condições de Pagamento</span>
                        <span className="text-xs ml-1 text-muted-foreground truncate">
                          {"{{{payment_terms}}"} {/* Fixed: Escaped curly braces */}
                        </span>
                      </Badge>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="preview" className="border rounded-md p-4 mt-2">
                <ScrollArea className="h-[400px]">
                  <div className="prose max-w-none">
                    <div 
                      dangerouslySetInnerHTML={{ 
                        __html: processTextForPreview(content) 
                      }} 
                    />
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : 'Salvar Modelo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
