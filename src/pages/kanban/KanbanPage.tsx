
import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useKanbanData } from '@/hooks/useKanbanData';
import { KanbanColumn } from '@/components/kanban/KanbanColumn';
import { AddTaskDialog } from '@/components/kanban/AddTaskDialog';
import { BoardSelector } from '@/components/kanban/BoardSelector';
import { ColumnSettings } from '@/components/kanban/ColumnSettings';
import { KanbanTask } from '@/types/kanban';

export default function KanbanPage() {
  const {
    boards,
    currentBoard,
    currentBoardId,
    setCurrentBoardId,
    columns,
    tasks,
    addBoard,
    deleteBoard,
    addColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
    addChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
  } = useKanbanData();

  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    const overColumn = columns.find(c => c.id === over.id);
    if (overColumn && activeTask.column_id !== overColumn.id) {
      moveTask(activeTask.id, overColumn.id);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
  };

  const sortedColumns = [...columns].sort((a, b) => a.order - b.order);
  const isAllTasksView = currentBoardId === 'all-tasks';
  const isProjectBoard = currentBoardId === 'projects-board';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {currentBoard?.name || 'Kanban'}
          </h1>
          <p className="text-muted-foreground">
            {currentBoard?.description || 'Gerencie suas tarefas e projetos com o quadro Kanban'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <BoardSelector
            boards={boards}
            currentBoardId={currentBoardId}
            onBoardChange={setCurrentBoardId}
            onAddBoard={addBoard}
            onDeleteBoard={deleteBoard}
          />
          {!isAllTasksView && (
            <>
              <Button onClick={() => setIsAddTaskOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Nova Tarefa
              </Button>
              <ColumnSettings
                columns={columns}
                onAddColumn={addColumn}
                onUpdateColumn={updateColumn}
                onDeleteColumn={deleteColumn}
                onReorderColumns={reorderColumns}
              />
            </>
          )}
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-6">
          {sortedColumns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={tasks.filter(task => task.column_id === column.id)}
              isAllTasksView={isAllTasksView}
              onUpdateColumn={updateColumn}
              onDeleteColumn={deleteColumn}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onAddChecklistItem={addChecklistItem}
              onUpdateChecklistItem={updateChecklistItem}
              onDeleteChecklistItem={deleteChecklistItem}
            />
          ))}
        </div>
      </DndContext>

      {!isAllTasksView && (
        <AddTaskDialog
          open={isAddTaskOpen}
          onClose={() => setIsAddTaskOpen(false)}
          onAddTask={(title, description, checklist, projectId) => {
            const firstColumn = sortedColumns[0];
            if (firstColumn) {
              addTask(firstColumn.id, title, description, projectId);
            }
          }}
          isProjectBoard={isProjectBoard}
        />
      )}
    </div>
  );
}
