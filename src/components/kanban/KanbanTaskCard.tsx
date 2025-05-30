
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MoreHorizontal, Edit, Trash2, CheckSquare, FolderKanban } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { KanbanTask, KanbanChecklistItem } from '@/types/kanban';
import { useState } from 'react';
import { EditTaskDialog } from './EditTaskDialog';

interface KanbanTaskCardProps {
  task: KanbanTask;
  onUpdate: (taskId: string, updates: Partial<KanbanTask>) => void;
  onDelete: (taskId: string) => void;
  onAddChecklistItem: (taskId: string, title: string) => void;
  onUpdateChecklistItem: (taskId: string, itemId: string, updates: Partial<KanbanChecklistItem>) => void;
  onDeleteChecklistItem: (taskId: string, itemId: string) => void;
  showBoardLabel?: boolean;
  boardName?: string;
}

export function KanbanTaskCard({ 
  task, 
  onUpdate, 
  onDelete,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem,
  showBoardLabel = false,
  boardName
}: KanbanTaskCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Média';
      case 'low':
        return 'Baixa';
      default:
        return 'Média';
    }
  };

  const completedItems = task.checklist?.filter(item => item.completed).length || 0;
  const totalItems = task.checklist?.length || 0;

  // Para tarefas no Hub, usar o sourceBoardName se disponível
  const displayBoardName = task.sourceBoardName || boardName;

  // Verificar se é uma tarefa de projeto
  const isProjectTask = task.isProjectTask || task.id.startsWith('project-');

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
      >
        <CardContent className="p-3">
          <div className="flex items-start justify-between mb-2">
            <h4 className="text-sm font-medium line-clamp-2">{task.title}</h4>
            {!isProjectTask && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreHorizontal className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete(task.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          
          {task.description && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {task.description}
            </p>
          )}

          {totalItems > 0 && (
            <div className="flex items-center gap-2 mb-2">
              <CheckSquare className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {completedItems}/{totalItems}
              </span>
              <div className="flex-1 bg-gray-200 rounded-full h-1">
                <div 
                  className="bg-green-600 h-1 rounded-full transition-all"
                  style={{ width: `${totalItems > 0 ? (completedItems / totalItems) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className={getPriorityColor(task.priority)}>
              {getPriorityLabel(task.priority)}
            </Badge>
            
            {task.due_date && (
              <div className="flex items-center text-xs text-muted-foreground">
                <Calendar className="h-3 w-3 mr-1" />
                {new Date(task.due_date).toLocaleDateString('pt-BR')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {showBoardLabel && displayBoardName && (
              <Badge variant="outline" className="text-xs">
                <FolderKanban className="h-3 w-3 mr-1" />
                {displayBoardName}
              </Badge>
            )}
            
            {isProjectTask && (
              <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                Projeto
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {!isProjectTask && (
        <EditTaskDialog
          open={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          task={task}
          onUpdateTask={onUpdate}
          onAddChecklistItem={onAddChecklistItem}
          onUpdateChecklistItem={onUpdateChecklistItem}
          onDeleteChecklistItem={onDeleteChecklistItem}
        />
      )}
    </>
  );
}
