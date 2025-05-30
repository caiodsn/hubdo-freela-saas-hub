
import { useState, useEffect } from 'react';
import { ProjectTask } from '@/types';

export function useProjectTasksPersistence(projectId: string, initialTasks: ProjectTask[]) {
  const [tasks, setTasks] = useState<ProjectTask[]>(initialTasks);

  // Carregar tarefas do localStorage na inicialização
  useEffect(() => {
    const storageKey = `project_tasks_${projectId}`;
    const savedTasks = localStorage.getItem(storageKey);
    
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks);
        // Garantir que todas as tarefas tenham um status válido
        const tasksWithStatus = parsedTasks.map((task: any) => ({
          ...task,
          status: task.status || 'todo',
          kanban_status: task.kanban_status || task.status || 'todo',
          completed: task.status === 'done' || task.completed
        }));
        setTasks(tasksWithStatus);
      } catch (error) {
        console.error('Error parsing saved tasks:', error);
        setTasks(initialTasks);
      }
    } else {
      setTasks(initialTasks);
    }
  }, [projectId, initialTasks]);

  // Salvar tarefas no localStorage sempre que mudarem
  useEffect(() => {
    const storageKey = `project_tasks_${projectId}`;
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    
    // Disparar evento customizado para notificar o Kanban sobre mudanças
    window.dispatchEvent(new CustomEvent('projectTasksUpdated', { 
      detail: { projectId, tasks } 
    }));
  }, [tasks, projectId]);

  const updateTask = (taskId: string, updates: Partial<ProjectTask>) => {
    setTasks(prevTasks => 
      prevTasks.map(task => {
        if (task.id === taskId) {
          const updatedTask = { ...task, ...updates };
          
          // Sincronizar status e completed
          if (updates.status) {
            updatedTask.status = updates.status;
            updatedTask.kanban_status = updates.status === 'in_progress' ? 'in-progress' : updates.status;
            updatedTask.completed = updates.status === 'done';
          }
          
          if (updates.completed !== undefined) {
            updatedTask.completed = updates.completed;
            updatedTask.status = updates.completed ? 'done' : 'todo';
            updatedTask.kanban_status = updatedTask.status;
          }
          
          return updatedTask;
        }
        return task;
      })
    );
  };

  const addTask = (newTask: ProjectTask) => {
    const taskWithDefaults: ProjectTask = {
      ...newTask,
      status: newTask.status || 'todo',
      completed: newTask.status === 'done',
      kanban_status: newTask.status === 'in_progress' ? 'in-progress' : (newTask.status || 'todo')
    };
    setTasks(prevTasks => [...prevTasks, taskWithDefaults]);
  };

  const deleteTask = (taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  const toggleTaskCompletion = (taskId: string) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId 
          ? { 
              ...task, 
              completed: !task.completed,
              status: !task.completed ? 'done' : 'todo',
              kanban_status: !task.completed ? 'done' : 'todo'
            }
          : task
      )
    );
  };

  return {
    tasks,
    updateTask,
    addTask,
    deleteTask,
    toggleTaskCompletion,
    setTasks
  };
}
