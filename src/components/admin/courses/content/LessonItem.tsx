
import { useState } from 'react';
import { ArrowUpDown, Edit, Trash2, Video, FileText, File, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EditLessonDialog } from './EditLessonDialog';
import { CourseLesson } from '@/types';

// Add the interface for EditLessonDialog props
export interface EditLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: CourseLesson;
  onUpdate: () => void;
}

interface LessonItemProps {
  lesson: CourseLesson;
  onUpdate: () => void;
  onReorder?: (direction: 'up' | 'down') => void;
  showReorderButtons?: boolean;
}

export default function LessonItem({ lesson, onUpdate, onReorder, showReorderButtons }: LessonItemProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const contentTypeBadge = () => {
    switch (lesson.content_type) {
      case 'video':
        return <Badge variant="secondary"><Video className="h-3 w-3 mr-2" /> Vídeo</Badge>;
      case 'text':
        return <Badge variant="secondary"><FileText className="h-3 w-3 mr-2" /> Texto</Badge>;
      case 'pdf':
        return <Badge variant="secondary"><File className="h-3 w-3 mr-2" /> PDF</Badge>;
      default:
        return null;
    }
  };

  return (
    <>
      <Card className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          {showReorderButtons && (
            <div className="flex flex-col space-y-1">
              <Button variant="ghost" size="icon" onClick={() => onReorder?.('up')}>
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => onReorder?.('down')}>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="flex-1">
            <h4 className="font-semibold">{lesson.title}</h4>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <span>Posição: {lesson.position}</span>
              {contentTypeBadge()}
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="icon" onClick={() => setIsEditDialogOpen(true)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="text-red-500 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      <EditLessonDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        lesson={lesson}
        onUpdate={onUpdate}
      />
    </>
  );
}
