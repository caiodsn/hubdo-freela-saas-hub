
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CONTRACT_TEMPLATES_CATEGORIES } from '@/types/contracts';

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
  const { toast } = useToast();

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

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Modelo de Contrato</DialogTitle>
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
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : 'Salvar Modelo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
