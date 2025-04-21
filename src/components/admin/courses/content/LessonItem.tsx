
import { useState } from 'react';
import { Edit, Trash2, Video, FileText, File } from 'lucide-react';
import { CourseLesson } from '@/types/courses';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { EditLessonDialog } from './EditLessonDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface LessonItemProps {
  lesson: CourseLesson;
  onUpdate: () => void;
}

export default function LessonItem({ lesson, onUpdate }: LessonItemProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getLessonTypeIcon = () => {
    switch (lesson.content_type) {
      case 'video':
        return <Video className="h-4 w-4 text-blue-500" />;
      case 'pdf':
        return <File className="h-4 w-4 text-red-500" />;
      case 'text':
        return <FileText className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('course_lessons')
        .delete()
        .eq('id', lesson.id);
        
      if (error) throw error;
      
      toast({
        title: 'Aula excluída com sucesso',
        description: `A aula "${lesson.title}" foi excluída.`,
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast({
        title: 'Erro ao excluir aula',
        description: 'Ocorreu um erro ao excluir a aula. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between border rounded-md p-3">
        <div className="flex items-center space-x-3">
          {getLessonTypeIcon()}
          <div>
            <h4 className="font-medium">{lesson.title}</h4>
            {lesson.release_days !== undefined && lesson.release_days > 0 && (
              <span className="text-xs text-muted-foreground">
                Liberada após {lesson.release_days} dia{lesson.release_days > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsDeleting(true)}
            className="text-red-500 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <EditLessonDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        lesson={lesson}
        onUpdate={onUpdate}
      />
      
      <AlertDialog open={isDeleting} onOpenChange={setIsDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Aula</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a aula "{lesson.title}"? Esta ação é irreversível.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isLoading}
              className="bg-red-500 hover:bg-red-600"
            >
              {isLoading ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
