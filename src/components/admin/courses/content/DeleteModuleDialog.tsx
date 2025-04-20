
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
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CourseModule } from '@/types';
import { AlertTriangle } from 'lucide-react';

interface DeleteModuleDialogProps {
  module: CourseModule;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteModuleDialog({
  module,
  open,
  onClose,
  onSuccess
}: DeleteModuleDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const handleDelete = async () => {
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from("course_modules")
        .delete()
        .eq("id", module.id);
      
      if (error) throw error;
      
      toast({
        title: "Módulo excluído",
        description: "O módulo foi excluído com sucesso",
      });
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error deleting module:", error);
      toast({
        title: "Erro ao excluir módulo",
        description: error.message || "Ocorreu um erro ao excluir o módulo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" /> Excluir Módulo
          </DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. Isso excluirá permanentemente o módulo
            "{module.title}" e todas as suas aulas.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-red-50 border border-red-200 rounded-md p-4 my-4">
          <p className="text-red-800 text-sm">
            Atenção: Todas as aulas deste módulo serão excluídas permanentemente.
            O progresso dos alunos nessas aulas também será perdido.
          </p>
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
            type="button" 
            variant="destructive" 
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Excluindo..." : "Excluir Módulo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
