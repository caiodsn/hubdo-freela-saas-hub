
import React, { useState } from 'react';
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
import { extendedSupabase as supabase } from "@/integrations/supabase/extended-client";
import { useToast } from "@/hooks/use-toast";

interface AddModuleDialogProps {
  courseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onModuleAdded: () => void;
  position: number;
}

export function AddModuleDialog({
  courseId,
  open,
  onOpenChange,
  onModuleAdded,
  position
}: AddModuleDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  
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
        .insert({
          course_id: courseId,
          title,
          description: description || undefined,
          position
        });
      
      if (error) throw error;
      
      toast({
        title: "Módulo adicionado",
        description: "O módulo foi adicionado com sucesso",
      });
      
      onModuleAdded();
      onOpenChange(false);
      
      // Reset form
      setTitle("");
      setDescription("");
    } catch (error: any) {
      console.error("Error adding module:", error);
      toast({
        title: "Erro ao adicionar módulo",
        description: error.message || "Ocorreu um erro ao adicionar o módulo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Adicionar Novo Módulo</DialogTitle>
            <DialogDescription>
              Crie um novo módulo para organizar o conteúdo do curso.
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
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !title}
            >
              {loading ? "Adicionando..." : "Adicionar Módulo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
