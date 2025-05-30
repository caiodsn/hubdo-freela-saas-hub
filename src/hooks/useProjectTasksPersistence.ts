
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
          status: task.status || (task.completed ? 'completed' : 'pending'),
          kanban_status: task.kanban_status || (task.completed ? 'done' : 'todo')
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
  }, [tasks, projectId]);

  const updateTask = (taskId: string, updates: Partial<ProjectTask>) => {
    setTasks(prevTasks => 
      prevTasks.map(task => {
        if (task.id === taskId) {
          const updatedTask = { ...task, ...updates };
          
          // Sincronizar status e completed
          if (updates.status && updates.status === 'completed') {
            updatedTask.completed = true;
          } else if (updates.status && updates.status !== 'completed') {
            updatedTask.completed = false;
          }
          
          if (updates.completed === true) {
            updatedTask.status = 'completed';
          } else if (updates.completed === false && updatedTask.status === 'completed') {
            updatedTask.status = 'pending';
          }
          
          return updatedTask;
        }
        return task;
      })
    );
  };

  const addTask = (newTask: ProjectTask) => {
    const getKanbanStatus = (status: string): 'todo' | 'in-progress' | 'review' | 'done' => {
      switch (status) {
        case 'completed':
          return 'done';
        case 'in_progress':
          return 'in-progress';
        default:
          return 'todo';
      }
    };

    const taskWithDefaults: ProjectTask = {
      ...newTask,
      status: newTask.status || 'pending',
      completed: newTask.completed || newTask.status === 'completed',
      kanban_status: getKanbanStatus(newTask.status || 'pending')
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
              status: !task.completed ? 'completed' : 'pending',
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
