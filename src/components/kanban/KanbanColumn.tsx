
import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Plus, Edit, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { KanbanColumn as KanbanColumnType, KanbanTask, KanbanChecklistItem } from '@/types/kanban';
import { KanbanTaskCard } from './KanbanTaskCard';
import { AddTaskDialog } from './AddTaskDialog';
import { EditColumnDialog } from './EditColumnDialog';

interface KanbanColumnProps {
  column: KanbanColumnType;
  tasks: KanbanTask[];
  isAllTasksView?: boolean;
  onUpdateColumn: (columnId: string, updates: Partial<KanbanColumnType>) => void;
  onDeleteColumn: (columnId: string) => void;
  onAddTask: (columnId: string, title: string, description?: string, checklist?: KanbanChecklistItem[]) => void;
  onUpdateTask: (taskId: string, updates: Partial<KanbanTask>) => void;
  onDeleteTask: (taskId: string) => void;
  onAddChecklistItem: (taskId: string, title: string) => void;
  onUpdateChecklistItem: (taskId: string, itemId: string, updates: Partial<KanbanChecklistItem>) => void;
  onDeleteChecklistItem: (taskId: string, itemId: string) => void;
}

export function KanbanColumn({
  column,
  tasks,
  isAllTasksView = false,
  onUpdateColumn,
  onDeleteColumn,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem,
}: KanbanColumnProps) {
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isEditColumnOpen, setIsEditColumnOpen] = useState(false);

  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  const taskIds = tasks.map(task => task.id);

  const getBoardNameForTask = (task: KanbanTask) => {
    // Para tarefas do board "Todas as Tarefas", precisamos descobrir o board original
    if (task.board_id === 'default-board') return 'Tarefas';
    // Você pode expandir isso para outros boards
    return task.board_id;
  };

  return (
    <div ref={setNodeRef} className="w-80 flex-shrink-0">
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: column.color }}
              />
              <CardTitle className="text-sm font-medium">{column.title}</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {tasks.length}
              </Badge>
            </div>
            {!isAllTasksView && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsEditColumnOpen(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Editar Coluna
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDeleteColumn(column.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir Coluna
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-2 mb-3">
              {tasks.map((task) => (
                <KanbanTaskCard
                  key={task.id}
                  task={task}
                  onUpdate={onUpdateTask}
                  onDelete={onDeleteTask}
                  onAddChecklistItem={onAddChecklistItem}
                  onUpdateChecklistItem={onUpdateChecklistItem}
                  onDeleteChecklistItem={onDeleteChecklistItem}
                  showBoardLabel={isAllTasksView}
                  boardName={isAllTasksView ? getBoardNameForTask(task) : undefined}
                />
              ))}
            </div>
          </SortableContext>
          
          {!isAllTasksView && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={() => setIsAddTaskOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar tarefa
            </Button>
          )}
        </CardContent>
      </Card>

      {!isAllTasksView && (
        <>
          <AddTaskDialog
            open={isAddTaskOpen}
            onClose={() => setIsAddTaskOpen(false)}
            onAddTask={(title, description, checklist) => onAddTask(column.id, title, description, checklist)}
          />

          <EditColumnDialog
            open={isEditColumnOpen}
            onClose={() => setIsEditColumnOpen(false)}
            column={column}
            onUpdateColumn={onUpdateColumn}
          />
        </>
      )}
    </div>
  );
}
