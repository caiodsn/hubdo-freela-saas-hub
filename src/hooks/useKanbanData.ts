
import { useState, useEffect } from 'react';
import { KanbanBoard, KanbanColumn, KanbanTask, KanbanChecklistItem } from '@/types/kanban';
import { ProjectTask } from '@/types';

// Mock data inicial
const initialBoards: KanbanBoard[] = [
  {
    id: 'all-tasks',
    name: 'Hub de Tarefas',
    description: 'Visualização unificada de todas as tarefas de todos os Kanbans',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'projects-board',
    name: 'Projetos',
    description: 'Tarefas de todos os projetos',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'default-board',
    name: 'Tarefas Gerais',
    description: 'Kanban principal para tarefas gerais',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const createDefaultColumns = (boardId: string): KanbanColumn[] => [
  {
    id: `${boardId}-todo`,
    title: 'A Fazer',
    color: '#6b7280',
    order: 1,
    board_id: boardId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: `${boardId}-in-progress`,
    title: 'Em Andamento',
    color: '#f59e0b',
    order: 2,
    board_id: boardId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: `${boardId}-review`,
    title: 'Revisão',
    color: '#3b82f6',
    order: 3,
    board_id: boardId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: `${boardId}-done`,
    title: 'Concluído',
    color: '#10b981',
    order: 4,
    board_id: boardId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Colunas para o Hub de Tarefas
const createAllTasksColumns = (): KanbanColumn[] => [
  {
    id: 'all-todo',
    title: 'A Fazer',
    color: '#6b7280',
    order: 1,
    board_id: 'all-tasks',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'all-in-progress',
    title: 'Em Andamento',
    color: '#f59e0b',
    order: 2,
    board_id: 'all-tasks',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'all-review',
    title: 'Revisão',
    color: '#3b82f6',
    order: 3,
    board_id: 'all-tasks',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'all-done',
    title: 'Concluído',
    color: '#10b981',
    order: 4,
    board_id: 'all-tasks',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const initialColumns: KanbanColumn[] = [
  ...createAllTasksColumns(),
  ...createDefaultColumns('projects-board'),
  ...createDefaultColumns('default-board')
];

export function useKanbanData() {
  const [boards, setBoards] = useState<KanbanBoard[]>([]);
  const [currentBoardId, setCurrentBoardId] = useState<string>('all-tasks');
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [tasks, setTasks] = useState<KanbanTask[]>([]);

  // Função para mapear status de projeto para coluna do kanban
  const mapProjectStatusToColumn = (status: string, boardId: string): string => {
    const prefix = boardId === 'all-tasks' ? 'all' : boardId;
    switch (status) {
      case 'todo':
        return `${prefix}-todo`;
      case 'in_progress':
        return `${prefix}-in-progress`;
      case 'review':
        return `${prefix}-review`;
      case 'done':
        return `${prefix}-done`;
      default:
        return `${prefix}-todo`;
    }
  };

  // Função para mapear coluna para status de projeto
  const mapColumnToProjectStatus = (columnId: string): 'todo' | 'in_progress' | 'review' | 'done' => {
    if (columnId.includes('todo')) return 'todo';
    if (columnId.includes('in-progress')) return 'in_progress';
    if (columnId.includes('review')) return 'review';
    if (columnId.includes('done')) return 'done';
    return 'todo';
  };

  // Função para carregar tarefas de projetos do localStorage
  const loadProjectTasks = (): KanbanTask[] => {
    try {
      const projectsData = localStorage.getItem('projects');
      if (!projectsData) return [];

      const projects = JSON.parse(projectsData);
      const projectTasks: KanbanTask[] = [];

      projects.forEach((project: any) => {
        // Carregar tarefas específicas do projeto do localStorage
        const projectTasksKey = `project_tasks_${project.id}`;
        const savedProjectTasks = localStorage.getItem(projectTasksKey);
        
        if (savedProjectTasks) {
          try {
            const tasks = JSON.parse(savedProjectTasks);
            tasks.forEach((task: any) => {
              const kanbanTask: KanbanTask = {
                id: `project-${project.id}-task-${task.id}`,
                title: task.title,
                description: task.description || `Tarefa do projeto: ${project.title}`,
                column_id: mapProjectStatusToColumn(task.status || 'todo', 'projects-board'),
                board_id: 'projects-board',
                project_id: project.id,
                priority: 'medium' as const,
                order: 0,
                created_at: task.created_at || new Date().toISOString(),
                updated_at: task.updated_at || new Date().toISOString(),
                checklist: [],
                sourceBoardName: project.title,
                isProjectTask: true,
              };
              projectTasks.push(kanbanTask);
            });
          } catch (error) {
            console.error(`Error parsing tasks for project ${project.id}:`, error);
          }
        }
      });

      return projectTasks;
    } catch (error) {
      console.error('Error loading project tasks:', error);
      return [];
    }
  };

  // Função para salvar tarefa no projeto
  const saveTaskToProject = (projectId: string, task: KanbanTask) => {
    try {
      const projectTasksKey = `project_tasks_${projectId}`;
      const savedProjectTasks = localStorage.getItem(projectTasksKey);
      let projectTasks = [];
      
      if (savedProjectTasks) {
        projectTasks = JSON.parse(savedProjectTasks);
      }

      const newProjectTask: ProjectTask = {
        id: `task-${Date.now()}`,
        project_id: projectId,
        projectId: projectId,
        title: task.title,
        description: task.description,
        status: mapColumnToProjectStatus(task.column_id),
        completed: task.column_id.includes('done'),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      projectTasks.push(newProjectTask);
      localStorage.setItem(projectTasksKey, JSON.stringify(projectTasks));
      
      return newProjectTask.id;
    } catch (error) {
      console.error('Error saving task to project:', error);
      return null;
    }
  };

  useEffect(() => {
    // Carregar boards do localStorage ou usar padrão
    const savedBoards = localStorage.getItem('kanban_boards');
    if (savedBoards) {
      try {
        const parsedBoards = JSON.parse(savedBoards);
        const validBoards = parsedBoards.filter((board: KanbanBoard) => 
          board && board.id && board.name
        );
        
        // Garantir que os boards padrão sempre existam
        const hasAllTasks = validBoards.find((b: KanbanBoard) => b.id === 'all-tasks');
        const hasProjectsBoard = validBoards.find((b: KanbanBoard) => b.id === 'projects-board');
        const hasDefaultBoard = validBoards.find((b: KanbanBoard) => b.id === 'default-board');
        
        let finalBoards = [...validBoards];
        if (!hasAllTasks) {
          finalBoards.unshift(initialBoards[0]);
        }
        if (!hasProjectsBoard) {
          finalBoards.splice(1, 0, initialBoards[1]);
        }
        if (!hasDefaultBoard) {
          finalBoards.push(initialBoards[2]);
        }
        
        setBoards(finalBoards);
      } catch (error) {
        console.error('Error loading boards:', error);
        setBoards(initialBoards);
      }
    } else {
      setBoards(initialBoards);
    }

    // Carregar colunas do localStorage ou usar padrão
    const savedColumns = localStorage.getItem('kanban_columns');
    if (savedColumns) {
      try {
        const parsedColumns = JSON.parse(savedColumns);
        setColumns(parsedColumns);
        
        // Verificar se os boards padrão têm colunas
        const allTasksColumns = parsedColumns.filter((c: KanbanColumn) => c.board_id === 'all-tasks');
        const projectsBoardColumns = parsedColumns.filter((c: KanbanColumn) => c.board_id === 'projects-board');
        const defaultBoardColumns = parsedColumns.filter((c: KanbanColumn) => c.board_id === 'default-board');
        
        if (allTasksColumns.length === 0 || projectsBoardColumns.length === 0 || defaultBoardColumns.length === 0) {
          const newColumns = [...parsedColumns, ...initialColumns.filter(col => 
            !parsedColumns.find((existing: KanbanColumn) => existing.id === col.id)
          )];
          setColumns(newColumns);
          localStorage.setItem('kanban_columns', JSON.stringify(newColumns));
        }
      } catch (error) {
        console.error('Error loading columns:', error);
        setColumns(initialColumns);
      }
    } else {
      setColumns(initialColumns);
    }

    // Carregar tarefas do localStorage
    const savedTasks = localStorage.getItem('kanban_tasks');
    let kanbanTasks: KanbanTask[] = [];
    
    if (savedTasks) {
      try {
        kanbanTasks = JSON.parse(savedTasks);
      } catch (error) {
        console.error('Error loading tasks:', error);
      }
    }

    // Carregar tarefas de projetos
    const projectTasks = loadProjectTasks();
    
    // Combinar tarefas do kanban com tarefas de projetos
    const allTasks = [...kanbanTasks, ...projectTasks];
    setTasks(allTasks);

    // Escutar mudanças nas tarefas de projeto
    const handleProjectTasksUpdate = () => {
      const updatedProjectTasks = loadProjectTasks();
      setTasks(prevTasks => {
        const nonProjectTasks = prevTasks.filter(task => !task.isProjectTask);
        return [...nonProjectTasks, ...updatedProjectTasks];
      });
    };

    window.addEventListener('projectTasksUpdated', handleProjectTasksUpdate);

    return () => {
      window.removeEventListener('projectTasksUpdated', handleProjectTasksUpdate);
    };
  }, []);

  // Salvar no localStorage sempre que mudarem (exceto para tarefas que incluem tarefas de projeto)
  useEffect(() => {
    if (boards.length > 0) {
      localStorage.setItem('kanban_boards', JSON.stringify(boards));
    }
  }, [boards]);

  useEffect(() => {
    if (columns.length > 0) {
      localStorage.setItem('kanban_columns', JSON.stringify(columns));
    }
  }, [columns]);

  useEffect(() => {
    // Salvar apenas tarefas do kanban (não de projetos)
    const kanbanOnlyTasks = tasks.filter(task => !task.isProjectTask);
    localStorage.setItem('kanban_tasks', JSON.stringify(kanbanOnlyTasks));
  }, [tasks]);

  const currentBoard = boards.find(b => b.id === currentBoardId);
  const currentColumns = columns.filter(c => c.board_id === currentBoardId);
  
  // Função para mapear coluna original para equivalente no Hub
  const mapColumnToHub = (originalColumnId: string): string => {
    if (originalColumnId.includes('todo') || originalColumnId.includes('pending')) return 'all-todo';
    if (originalColumnId.includes('in-progress') || originalColumnId.includes('doing')) return 'all-in-progress';
    if (originalColumnId.includes('review') || originalColumnId.includes('testing')) return 'all-review';
    if (originalColumnId.includes('done') || originalColumnId.includes('completed')) return 'all-done';
    return 'all-todo'; // Default
  };

  // Para o Hub de Tarefas, mostrar todas as tarefas de outros boards + tarefas de projetos
  const currentTasks = currentBoardId === 'all-tasks' 
    ? tasks.filter(t => t.board_id !== 'all-tasks' || t.isProjectTask).map(task => {
        if (task.isProjectTask) {
          return {
            ...task,
            column_id: mapColumnToHub(task.column_id),
          };
        }
        
        const sourceBoard = boards.find(b => b.id === task.board_id);
        return {
          ...task,
          column_id: mapColumnToHub(task.column_id),
          sourceBoardName: sourceBoard?.name || 'Board Desconhecido'
        };
      })
    : tasks.filter(t => t.board_id === currentBoardId);

  const addBoard = (name: string, description?: string) => {
    const newBoard: KanbanBoard = {
      id: `board-${Date.now()}`,
      name,
      description,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    // Criar colunas padrão para o novo board
    const newColumns = createDefaultColumns(newBoard.id);
    
    const updatedBoards = [...boards, newBoard];
    const updatedColumns = [...columns, ...newColumns];
    
    setBoards(updatedBoards);
    setColumns(updatedColumns);
    setCurrentBoardId(newBoard.id);
    
    // Forçar salvamento imediato
    localStorage.setItem('kanban_boards', JSON.stringify(updatedBoards));
    localStorage.setItem('kanban_columns', JSON.stringify(updatedColumns));
  };

  const deleteBoard = (boardId: string) => {
    // Definir boards protegidos
    const protectedBoards = ['all-tasks', 'projects-board'];
    
    // Não permitir excluir boards protegidos
    if (protectedBoards.includes(boardId)) {
      console.log('Não é possível excluir este Kanban - é um board essencial');
      return;
    }
    
    // Verificar se há pelo menos um board além dos protegidos
    const deletableBoards = boards.filter(board => !protectedBoards.includes(board.id));
    if (deletableBoards.length <= 1) {
      console.log('Deve existir pelo menos um board além dos boards essenciais');
      return;
    }
    
    // Remover board, colunas e tarefas relacionadas
    const updatedBoards = boards.filter(board => board.id !== boardId);
    const updatedColumns = columns.filter(col => col.board_id !== boardId);
    const updatedTasks = tasks.filter(task => task.board_id !== boardId);
    
    setBoards(updatedBoards);
    setColumns(updatedColumns);
    setTasks(updatedTasks);
    
    // Forçar salvamento imediato no localStorage
    localStorage.setItem('kanban_boards', JSON.stringify(updatedBoards));
    localStorage.setItem('kanban_columns', JSON.stringify(updatedColumns));
    localStorage.setItem('kanban_tasks', JSON.stringify(updatedTasks.filter(t => !t.isProjectTask)));
    
    // Se o board atual foi excluído, mudar para o Hub
    if (boardId === currentBoardId) {
      setCurrentBoardId('all-tasks');
    }
    
    console.log(`Board ${boardId} excluído com sucesso`);
  };

  const addColumn = (title: string, color: string) => {
    if (currentBoardId === 'all-tasks' || currentBoardId === 'projects-board') return; // Não permitir adicionar colunas no Hub ou no board de projetos
    
    const newColumn: KanbanColumn = {
      id: `col-${Date.now()}`,
      title,
      color,
      order: currentColumns.length + 1,
      board_id: currentBoardId,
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
    if (currentBoardId === 'all-tasks' || currentBoardId === 'projects-board') return; // Não permitir excluir colunas do Hub ou do board de projetos
    
    setColumns(columns.filter(col => col.id !== columnId));
    setTasks(tasks.filter(task => task.column_id !== columnId));
  };

  const reorderColumns = (columnIds: string[]) => {
    if (currentBoardId === 'all-tasks' || currentBoardId === 'projects-board') return; // Não permitir reordenar colunas do Hub ou do board de projetos
    
    const updatedColumns = columns.map(col => {
      const newOrder = columnIds.indexOf(col.id) + 1;
      return col.board_id === currentBoardId 
        ? { ...col, order: newOrder, updated_at: new Date().toISOString() }
        : col;
    });
    setColumns(updatedColumns);
  };

  const addTask = (columnId: string, title: string, description?: string, projectId?: string) => {
    if (currentBoardId === 'all-tasks') return; // Não permitir adicionar tarefas no Hub
    
    const newTask: KanbanTask = {
      id: `task-${Date.now()}`,
      title,
      description,
      column_id: columnId,
      board_id: currentBoardId,
      project_id: projectId,
      priority: 'medium',
      order: currentTasks.filter(t => t.column_id === columnId).length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      checklist: [],
    };

    // Se for no board de projetos e tem projectId, salvar no projeto também
    if (currentBoardId === 'projects-board' && projectId) {
      const projectTaskId = saveTaskToProject(projectId, newTask);
      if (projectTaskId) {
        newTask.isProjectTask = true;
        newTask.id = `project-${projectId}-task-${projectTaskId}`;
      }
    }

    setTasks([...tasks, newTask]);
  };

  const updateTask = (taskId: string, updates: Partial<KanbanTask>) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, ...updates, updated_at: new Date().toISOString() } : task
    ));
  };

  const moveTask = (taskId: string, newColumnId: string) => {
    if (currentBoardId === 'all-tasks') return; // Não permitir mover tarefas no Hub
    
    const task = tasks.find(t => t.id === taskId);
    if (task && task.isProjectTask && currentBoardId === 'projects-board') {
      // Para tarefas de projeto, atualizar também o status no localStorage do projeto
      const projectId = task.project_id;
      if (projectId) {
        const projectTasksKey = `project_tasks_${projectId}`;
        const savedProjectTasks = localStorage.getItem(projectTasksKey);
        
        if (savedProjectTasks) {
          try {
            const projectTasks = JSON.parse(savedProjectTasks);
            const originalTaskId = task.id.replace(`project-${projectId}-task-`, '');
            
            const updatedProjectTasks = projectTasks.map((pt: any) => {
              if (pt.id === originalTaskId) {
                const newStatus = mapColumnToProjectStatus(newColumnId);
                
                return {
                  ...pt,
                  status: newStatus,
                  completed: newStatus === 'done',
                  updated_at: new Date().toISOString()
                };
              }
              return pt;
            });
            
            localStorage.setItem(projectTasksKey, JSON.stringify(updatedProjectTasks));
          } catch (error) {
            console.error('Error updating project task status:', error);
          }
        }
      }
    }
    
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, column_id: newColumnId, updated_at: new Date().toISOString() }
        : task
    ));
  };

  const deleteTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    
    // Se for uma tarefa de projeto, remover também do localStorage do projeto
    if (task && task.isProjectTask && task.project_id) {
      const projectTasksKey = `project_tasks_${task.project_id}`;
      const savedProjectTasks = localStorage.getItem(projectTasksKey);
      
      if (savedProjectTasks) {
        try {
          const projectTasks = JSON.parse(savedProjectTasks);
          const originalTaskId = task.id.replace(`project-${task.project_id}-task-`, '');
          const updatedProjectTasks = projectTasks.filter((pt: any) => pt.id !== originalTaskId);
          localStorage.setItem(projectTasksKey, JSON.stringify(updatedProjectTasks));
        } catch (error) {
          console.error('Error deleting project task:', error);
        }
      }
    }
    
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  const addChecklistItem = (taskId: string, title: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newItem: KanbanChecklistItem = {
      id: `checklist-${Date.now()}`,
      task_id: taskId,
      title,
      completed: false,
      order: (task.checklist?.length || 0) + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { ...t, checklist: [...(t.checklist || []), newItem], updated_at: new Date().toISOString() }
        : t
    );
    setTasks(updatedTasks);
  };

  const updateChecklistItem = (taskId: string, itemId: string, updates: Partial<KanbanChecklistItem>) => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId && task.checklist
        ? {
            ...task,
            checklist: task.checklist.map(item =>
              item.id === itemId ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
            ),
            updated_at: new Date().toISOString()
          }
        : task
    );
    setTasks(updatedTasks);
  };

  const deleteChecklistItem = (taskId: string, itemId: string) => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId && task.checklist
        ? {
            ...task,
            checklist: task.checklist.filter(item => item.id !== itemId),
            updated_at: new Date().toISOString()
          }
        : task
    );
    setTasks(updatedTasks);
  };

  const importProjectTasks = (projectTasks: ProjectTask[], projectTitle: string) => {
    const importedTasks: KanbanTask[] = projectTasks.map(task => ({
      id: `project-task-${task.id}`,
      title: task.title,
      description: task.description,
      column_id: task.completed ? 'done' : task.status === 'in_progress' ? 'in-progress' : 'todo',
      board_id: currentBoardId,
      project_id: task.project_id,
      priority: 'medium' as const,
      order: currentTasks.length + 1,
      created_at: task.created_at,
      updated_at: task.updated_at,
      checklist: [],
    }));

    setTasks(prevTasks => [...prevTasks, ...importedTasks]);
  };

  return {
    boards,
    currentBoard,
    currentBoardId,
    setCurrentBoardId,
    columns: currentColumns,
    tasks: currentTasks,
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
    importProjectTasks,
  };
}
