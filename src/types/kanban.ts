
export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  column_id: string;
  project_id?: string;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  order: number;
  created_at: string;
  updated_at: string;
  subtasks?: KanbanSubtask[];
}

export interface KanbanSubtask {
  id: string;
  task_id: string;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}
