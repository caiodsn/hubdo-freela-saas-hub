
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
import { CourseLesson } from '@/types';
import { AlertTriangle } from 'lucide-react';

interface DeleteLessonDialogProps {
  lesson: CourseLesson;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteLessonDialog({
  lesson,
  open,
  onClose,
  onSuccess
}: DeleteLessonDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const handleDelete = async () => {
    try {
      setLoading(true);
      
      // First, delete any lesson progress entries
      await supabase
        .from("lesson_progress")
        .delete()
        .eq("lesson_id", lesson.id);
        
      // Then delete the lesson itself
      const { error } = await supabase
        .from("course_lessons")
        .delete()
        .eq("id", lesson.id);
      
      if (error) throw error;
      
      toast({
        title: "Aula excluída",
        description: "A aula foi excluída com sucesso",
      });
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error deleting lesson:", error);
      toast({
        title: "Erro ao excluir aula",
        description: error.message || "Ocorreu um erro ao excluir a aula",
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
            <AlertTriangle className="h-5 w-5" /> Excluir Aula
          </DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. Isso excluirá permanentemente a aula
            "{lesson.title}".
          </DialogDescription>
        </DialogHeader>

        <div className="bg-red-50 border border-red-200 rounded-md p-4 my-4">
          <p className="text-red-800 text-sm">
            Atenção: Todo o progresso dos alunos nesta aula será perdido.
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
            {loading ? "Excluindo..." : "Excluir Aula"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
