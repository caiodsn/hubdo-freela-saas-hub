
import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useKanbanData } from '@/hooks/useKanbanData';
import { KanbanColumn } from '@/components/kanban/KanbanColumn';
import { KanbanTaskCard } from '@/components/kanban/KanbanTaskCard';
import { AddColumnDialog } from '@/components/kanban/AddColumnDialog';
import { KanbanTask } from '@/types/kanban';

export default function KanbanPage() {
  const {
    columns,
    tasks,
    addColumn,
    updateColumn,
    deleteColumn,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
  } = useKanbanData();

  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kanban</h1>
          <p className="text-muted-foreground">
            Gerencie suas tarefas e projetos com o quadro Kanban
          </p>
        </div>
        <Button onClick={() => setIsAddColumnOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Coluna
        </Button>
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
              onUpdateColumn={updateColumn}
              onDeleteColumn={deleteColumn}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <KanbanTaskCard
              task={activeTask}
              onUpdate={() => {}}
              onDelete={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <AddColumnDialog
        open={isAddColumnOpen}
        onClose={() => setIsAddColumnOpen(false)}
        onAddColumn={addColumn}
      />
    </div>
  );
}
