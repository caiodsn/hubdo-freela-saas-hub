import { useState, useEffect } from 'react';
import { KanbanBoard, KanbanColumn, KanbanTask, KanbanChecklistItem } from '@/types/kanban';
import { ProjectTask } from '@/types';

// Mock data inicial
const initialBoards: KanbanBoard[] = [
  {
    id: 'default-board',
    name: 'Tarefas',
    description: 'Kanban principal para tarefas gerais',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const createDefaultColumns = (boardId: string): KanbanColumn[] => [
  {
    id: `${boardId}-paused`,
    title: 'Pausado',
    color: '#ef4444',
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

const initialColumns: KanbanColumn[] = createDefaultColumns('default-board');

export function useKanbanData() {
  const [boards, setBoards] = useState<KanbanBoard[]>([]);
  const [currentBoardId, setCurrentBoardId] = useState<string>('default-board');
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [tasks, setTasks] = useState<KanbanTask[]>([]);

  useEffect(() => {
    // Carregar boards do localStorage ou usar padrão
    const savedBoards = localStorage.getItem('kanban_boards');
    if (savedBoards) {
      const parsedBoards = JSON.parse(savedBoards);
      setBoards(parsedBoards);
      if (parsedBoards.length > 0 && !parsedBoards.find((b: KanbanBoard) => b.id === currentBoardId)) {
        setCurrentBoardId(parsedBoards[0].id);
      }
    } else {
      setBoards(initialBoards);
    }

    // Carregar colunas do localStorage ou usar padrão
    const savedColumns = localStorage.getItem('kanban_columns');
    if (savedColumns) {
      const parsedColumns = JSON.parse(savedColumns);
      setColumns(parsedColumns);
      
      // Verificar se o board default tem colunas, se não tiver, criar
      const defaultBoardColumns = parsedColumns.filter((c: KanbanColumn) => c.board_id === 'default-board');
      if (defaultBoardColumns.length === 0) {
        const newColumns = [...parsedColumns, ...initialColumns];
        setColumns(newColumns);
        localStorage.setItem('kanban_columns', JSON.stringify(newColumns));
      }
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
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const currentBoard = boards.find(b => b.id === currentBoardId);
  const currentColumns = columns.filter(c => c.board_id === currentBoardId);
  const currentTasks = tasks.filter(t => t.board_id === currentBoardId);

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
    
    setBoards([...boards, newBoard]);
    setColumns([...columns, ...newColumns]);
    setCurrentBoardId(newBoard.id);
  };

  const deleteBoard = (boardId: string) => {
    if (boards.length <= 1) return; // Não permitir excluir o último board
    
    setBoards(boards.filter(board => board.id !== boardId));
    setColumns(columns.filter(col => col.board_id !== boardId));
    setTasks(tasks.filter(task => task.board_id !== boardId));
    
    if (boardId === currentBoardId) {
      const remainingBoards = boards.filter(board => board.id !== boardId);
      setCurrentBoardId(remainingBoards[0].id);
    }
  };

  const addColumn = (title: string, color: string) => {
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
    setColumns(columns.filter(col => col.id !== columnId));
    setTasks(tasks.filter(task => task.column_id !== columnId));
  };

  const reorderColumns = (columnIds: string[]) => {
    const updatedColumns = columns.map(col => {
      const newOrder = columnIds.indexOf(col.id) + 1;
      return col.board_id === currentBoardId 
        ? { ...col, order: newOrder, updated_at: new Date().toISOString() }
        : col;
    });
    setColumns(updatedColumns);
  };

  const addTask = (columnId: string, title: string, description?: string, projectId?: string) => {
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
