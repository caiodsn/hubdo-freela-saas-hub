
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
        setTasks(parsedTasks);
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
      prevTasks.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      )
    );
  };

  const addTask = (newTask: ProjectTask) => {
    setTasks(prevTasks => [...prevTasks, newTask]);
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
              status: !task.completed ? 'completed' : 'pending'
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
