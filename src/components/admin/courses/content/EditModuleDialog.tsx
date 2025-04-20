
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CourseModule } from '@/types';

interface EditModuleDialogProps {
  module: CourseModule;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditModuleDialog({
  module,
  open,
  onClose,
  onSuccess
}: EditModuleDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(module.title || "");
  const [description, setDescription] = useState(module.description || "");
  
  useEffect(() => {
    // Reset form when module changes
    setTitle(module.title || "");
    setDescription(module.description || "");
  }, [module]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title) {
      toast({
        title: "Erro",
        description: "O título do módulo é obrigatório",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from("course_modules")
        .update({
          title,
          description: description || undefined
        })
        .eq("id", module.id);
      
      if (error) throw error;
      
      toast({
        title: "Módulo atualizado",
        description: "O módulo foi atualizado com sucesso",
      });
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error updating module:", error);
      toast({
        title: "Erro ao atualizar módulo",
        description: error.message || "Ocorreu um erro ao atualizar o módulo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar Módulo</DialogTitle>
            <DialogDescription>
              Atualize as informações do módulo.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Título do Módulo *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Digite o título do módulo"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Digite uma descrição para o módulo"
                rows={3}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !title}
            >
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
