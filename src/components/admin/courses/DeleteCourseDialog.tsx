
import React, { useState } from "react";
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
import { Course } from "@/types";
import { AlertTriangle } from "lucide-react";

interface DeleteCourseDialogProps {
  open: boolean;
  course: Course;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteCourseDialog({
  open,
  course,
  onClose,
  onSuccess,
}: DeleteCourseDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      
      // First delete enrollments for this course
      await supabase
        .from("course_enrollments")
        .delete()
        .eq("course_id", course.id);
      
      // Delete the course
      const { error } = await supabase
        .from("courses")
        .delete()
        .eq("id", course.id);

      if (error) throw error;

      onSuccess();
      onClose();
      
      toast({
        title: "Curso excluído",
        description: "O curso foi excluído com sucesso",
      });
    } catch (error: any) {
      console.error("Error deleting course:", error);
      toast({
        title: "Erro ao excluir curso",
        description: error.message || "Ocorreu um erro ao excluir o curso",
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
            <AlertTriangle className="h-5 w-5" /> Excluir Curso
          </DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. Isso excluirá permanentemente o curso
            "{course.title}" e todo o seu conteúdo.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-red-50 border border-red-200 rounded-md p-4 my-4">
          <p className="text-red-800 text-sm">
            Todos os módulos, aulas e matrículas associados a este curso também serão excluídos.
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
            {loading ? "Excluindo..." : "Excluir Curso"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
