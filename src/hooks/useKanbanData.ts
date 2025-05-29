
import { useState, useEffect } from 'react';
import { KanbanColumn, KanbanTask, KanbanSubtask } from '@/types/kanban';
import { ProjectTask } from '@/types';

// Mock data inicial
const initialColumns: KanbanColumn[] = [
  {
    id: 'todo',
    title: 'A Fazer',
    color: '#ef4444',
    order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'in-progress',
    title: 'Em Andamento',
    color: '#f59e0b',
    order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'review',
    title: 'Em Revisão',
    color: '#3b82f6',
    order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'done',
    title: 'Concluído',
    color: '#10b981',
    order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export function useKanbanData() {
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [tasks, setTasks] = useState<KanbanTask[]>([]);

  useEffect(() => {
    // Carregar colunas do localStorage ou usar padrão
    const savedColumns = localStorage.getItem('kanban_columns');
    if (savedColumns) {
      setColumns(JSON.parse(savedColumns));
    } else {
      setColumns(initialColumns);
    }

    // Carregar tarefas do localStorage
    const savedTasks = localStorage.getItem('kanban_tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Salvar no localStorage sempre que mudarem
  useEffect(() => {
    if (columns.length > 0) {
      localStorage.setItem('kanban_columns', JSON.stringify(columns));
    }
  }, [columns]);

  useEffect(() => {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addColumn = (title: string, color: string) => {
    const newColumn: KanbanColumn = {
      id: `col-${Date.now()}`,
      title,
      color,
      order: columns.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setColumns([...columns, newColumn]);
  };

  const updateColumn = (columnId: string, updates: Partial<KanbanColumn>) => {
    setColumns(columns.map(col => 
      col.id === columnId ? { ...col, ...updates, updated_at: new Date().toISOString() } : col
    ));
  };

  const deleteColumn = (columnId: string) => {
    setColumns(columns.filter(col => col.id !== columnId));
    setTasks(tasks.filter(task => task.column_id !== columnId));
  };

  const addTask = (columnId: string, title: string, description?: string, projectId?: string) => {
    const newTask: KanbanTask = {
      id: `task-${Date.now()}`,
      title,
      description,
      column_id: columnId,
      project_id: projectId,
      priority: 'medium',
      order: tasks.filter(t => t.column_id === columnId).length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (taskId: string, updates: Partial<KanbanTask>) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, ...updates, updated_at: new Date().toISOString() } : task
    ));
  };

  const moveTask = (taskId: string, newColumnId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, column_id: newColumnId, updated_at: new Date().toISOString() }
        : task
    ));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  // Importar tarefas de projeto
  const importProjectTasks = (projectTasks: ProjectTask[], projectTitle: string) => {
    const importedTasks: KanbanTask[] = projectTasks.map(task => ({
      id: `project-task-${task.id}`,
      title: task.title,
      description: task.description,
      column_id: task.completed ? 'done' : task.status === 'in_progress' ? 'in-progress' : 'todo',
      project_id: task.project_id,
      priority: 'medium' as const,
      order: tasks.length + 1,
      created_at: task.created_at,
      updated_at: task.updated_at,
    }));

    setTasks(prevTasks => [...prevTasks, ...importedTasks]);
  };

  return {
    columns,
    tasks,
    addColumn,
    updateColumn,
    deleteColumn,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
    importProjectTasks,
  };
}
