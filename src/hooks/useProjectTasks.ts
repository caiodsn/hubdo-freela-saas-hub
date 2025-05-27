
import { useState, useEffect } from 'react';
import { ProjectTask } from '@/types';

const STORAGE_KEY = 'project_tasks';

export function useProjectTasks(projectId: string, initialTasks: ProjectTask[]) {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);

  // Load tasks from localStorage when component mounts
  useEffect(() => {
    const savedTasks = localStorage.getItem(`${STORAGE_KEY}_${projectId}`);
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

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem(`${STORAGE_KEY}_${projectId}`, JSON.stringify(tasks));
    }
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
          ? { ...task, completed: !task.completed }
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
  };
}
