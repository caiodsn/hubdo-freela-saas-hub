
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ContractTemplate, CONTRACT_TEMPLATES_CATEGORIES } from '@/types/contracts';

interface EditContractTemplateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  template: ContractTemplate;
}

export function EditContractTemplateDialog({ 
  open, 
  onClose, 
  onSuccess, 
  template 
}: EditContractTemplateDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (template) {
      setTitle(template.title);
      setCategory(template.category);
      setContent(template.content);
    }
  }, [template]);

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
      const { error } = await supabase
        .from('contract_templates')
        .update({
          title,
          content,
          category,
        })
        .eq('id', template.id);

      if (error) throw error;

      toast({
        title: 'Modelo atualizado',
        description: 'O modelo de contrato foi atualizado com sucesso.',
      });
      
      handleClose();
      onSuccess();
    } catch (error) {
      console.error('Erro ao atualizar modelo de contrato:', error);
      toast({
        title: 'Erro ao atualizar modelo',
        description: 'Não foi possível atualizar o modelo de contrato.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Editar Modelo de Contrato</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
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
            <Label htmlFor="template-content">Conteúdo do Modelo</Label>
            <Textarea
              id="template-content"
              placeholder="Digite o conteúdo do modelo de contrato aqui..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[300px]"
            />
            <p className="text-xs text-gray-500">
              Dica: Use variáveis como {'{'}{'{'} client.name {'}'}{'}'} ou {'{'}{'{'} business.name {'}'}{'}'} para campos que serão substituídos automaticamente.
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || template.is_system}>
              {isLoading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
