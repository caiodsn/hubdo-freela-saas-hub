
import { useState } from 'react';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { useToast } from '@/hooks/use-toast';

interface DeleteCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseTitle: string;
  onDelete: () => void;
}

export default function DeleteCourseDialog({
  open,
  onOpenChange,
  courseId,
  courseTitle,
  onDelete,
}: DeleteCourseDialogProps) {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    
    try {
      // We need to delete course lessons first
      const { data: modules } = await supabase
        .from('course_modules')
        .select('id')
        .eq('course_id', courseId);
        
      if (modules && modules.length > 0) {
        const moduleIds = modules.map(module => module.id);
        
        // Delete lessons associated with these modules
        await supabase
          .from('course_lessons')
          .delete()
          .in('module_id', moduleIds);
      }
      
      // Delete course modules
      await supabase
        .from('course_modules')
        .delete()
        .eq('course_id', courseId);
        
      // Delete course enrollments
      await supabase
        .from('course_enrollments')
        .delete()
        .eq('course_id', courseId);
      
      // Finally delete the course
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);
        
      if (error) throw error;

      toast({
        title: 'Curso excluído com sucesso',
        description: `O curso "${courseTitle}" foi excluído.`,
      });
      
      onDelete();
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting course:', error);
      toast({
        title: 'Erro ao excluir curso',
        description: 'Ocorreu um erro ao excluir o curso. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir Curso</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o curso "{courseTitle}"? Esta ação é irreversível e todos os módulos, aulas e matrículas serão perdidos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e) => {
              e.preventDefault();
              handleDelete();
            }}
            disabled={isDeleting}
            className="bg-red-500 hover:bg-red-600"
          >
            {isDeleting ? 'Excluindo...' : 'Excluir'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
